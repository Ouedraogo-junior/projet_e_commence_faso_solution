<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\Commande;
use App\Models\Parametre;
use App\Models\Variante;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CommandeController extends Controller
{
    /**
     * Endpoint PUBLIC : l'acheteur passe commande avec un panier d'un ou plusieurs
     * articles. Vérifie et réserve le stock de chaque variante dans une seule
     * transaction, puis renvoie le lien WhatsApp pré-rempli.
     *
     * Payload :
     * {
     *   "lignes": [{ "variante_id": 1, "quantite": 2 }, { "variante_id": 5, "quantite": 1 }],
     *   "nom_client": "...", "telephone_client": "...", "localisation": "Pissy, Ouagadougou"
     * }
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'lignes' => ['required', 'array', 'min:1'],
            'lignes.*.variante_id' => ['required', 'exists:variantes,id'],
            'lignes.*.quantite' => ['required', 'integer', 'min:1'],
            'nom_client' => ['nullable', 'string', 'max:255'],
            'telephone_client' => ['required', 'string', 'max:30'],
            'localisation' => ['nullable', 'string', 'max:255'],
        ]);

        // Regroupe par variante (au cas où le même article apparaîtrait deux fois
        // dans le panier) pour ne verrouiller/vérifier chaque variante qu'une fois.
        $quantitesParVariante = collect($data['lignes'])
            ->groupBy('variante_id')
            ->map(fn ($lignes) => $lignes->sum('quantite'));

        $commande = DB::transaction(function () use ($data, $quantitesParVariante) {
            // Verrouille les variantes concernées dans un ordre constant (id croissant)
            // pour éviter les interblocages entre deux paniers concurrents qui
            // partageraient des articles.
            $variantes = Variante::whereIn('id', $quantitesParVariante->keys()->all())
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $sousTotal = 0;
            $lignesACreer = [];

            foreach ($quantitesParVariante as $varianteId => $quantite) {
                $variante = $variantes->get($varianteId);

                if (! $variante || $variante->stock_disponible < $quantite) {
                    $nom = $variante->libelle ?? 'cet article';
                    $dispo = $variante->stock_disponible ?? 0;
                    throw ValidationException::withMessages([
                        'lignes' => ["Stock insuffisant pour \"{$nom}\". Disponible : {$dispo}."],
                    ]);
                }

                $montantLigne = $variante->prix * $quantite;
                $sousTotal += $montantLigne;

                $lignesACreer[] = [
                    'variante_id' => $variante->id,
                    'quantite' => $quantite,
                    'prix_unitaire' => $variante->prix,
                    'montant_ligne' => $montantLigne,
                    'libelle_produit' => $variante->libelle,
                ];
            }

            $dureeMinutes = (int) Parametre::get('duree_reservation_minutes', 120);

            $commande = Commande::create([
                'nom_client' => $data['nom_client'] ?? null,
                'telephone_client' => $data['telephone_client'],
                'localisation' => $data['localisation'] ?? null,
                'montant_sous_total' => $sousTotal,
                'frais_livraison' => 0,
                'montant_total' => $sousTotal,
                'statut' => 'en_attente',
                'expires_at' => now()->addMinutes($dureeMinutes),
            ]);

            $commande->lignes()->createMany($lignesACreer);

            foreach ($quantitesParVariante as $varianteId => $quantite) {
                $variantes->get($varianteId)->increment('stock_reserve', $quantite);
            }

            return $commande;
        });

        return response()->json([
            'commande' => $commande->load('lignes'),
            'lien_whatsapp' => $this->lienWhatsapp($commande),
        ], 201);
    }

    /**
     * Endpoint PROTÉGÉ : liste des commandes pour le vendeur, filtrable par statut
     * (?statut=en_attente|confirmee|expiree|annulee).
     */
    public function index(Request $request)
    {
        return Commande::with('lignes')
            ->when($request->filled('statut'), fn ($q) => $q->where('statut', $request->statut))
            ->orderByDesc('created_at')
            ->paginate(20);
    }

    public function show(Commande $commande)
    {
        return $commande->load('lignes.variante.produit');
    }

    /**
     * Modification des frais de livraison / localisation par le vendeur,
     * tant que la commande est encore en attente (avant confirmation).
     */
    public function update(Request $request, Commande $commande)
    {
        if ($commande->statut !== 'en_attente') {
            return response()->json(['message' => "Cette commande n'est plus en attente."], 422);
        }

        $data = $request->validate([
            'localisation' => ['nullable', 'string', 'max:255'],
            'frais_livraison' => ['nullable', 'numeric', 'min:0'],
        ]);

        if (array_key_exists('frais_livraison', $data)) {
            $commande->frais_livraison = $data['frais_livraison'];
            $commande->montant_total = $commande->montant_sous_total + $commande->frais_livraison;
        }

        if (array_key_exists('localisation', $data)) {
            $commande->localisation = $data['localisation'];
        }

        $commande->save();

        return $commande;
    }

    /**
     * Confirmation manuelle du paiement par le vendeur : décrémente le stock réel
     * de chaque ligne et libère la réservation temporaire.
     */
    public function confirmer(Request $request, Commande $commande)
    {
        if ($commande->statut !== 'en_attente') {
            return response()->json(['message' => "Cette commande n'est plus en attente."], 422);
        }

        $data = $request->validate([
            'reference_transaction' => ['nullable', 'string', 'max:255'],
            'frais_livraison' => ['nullable', 'numeric', 'min:0'],
        ]);

        DB::transaction(function () use ($commande, $data) {
            foreach ($commande->lignes()->orderBy('variante_id')->get() as $ligne) {
                $variante = Variante::where('id', $ligne->variante_id)->lockForUpdate()->first();
                $variante->decrement('stock', $ligne->quantite);
                $variante->decrement('stock_reserve', $ligne->quantite);
            }

            if (array_key_exists('frais_livraison', $data)) {
                $commande->frais_livraison = $data['frais_livraison'];
                $commande->montant_total = $commande->montant_sous_total + $commande->frais_livraison;
            }

            $commande->statut = 'confirmee';
            $commande->confirmed_at = now();
            $commande->reference_transaction = $data['reference_transaction'] ?? $commande->reference_transaction;
            $commande->save();

            Activite::enregistrer(
                'commande.confirmee',
                "a confirmé le paiement de la commande {$commande->reference}",
                $commande,
            );
        });

        return $commande->fresh('lignes');
    }

    /**
     * Annulation manuelle par le vendeur : libère simplement la réservation
     * de chaque ligne, sans toucher au stock réel.
     */
    public function annuler(Commande $commande)
    {
        if ($commande->statut !== 'en_attente') {
            return response()->json(['message' => "Cette commande n'est plus en attente."], 422);
        }

        DB::transaction(function () use ($commande) {
            foreach ($commande->lignes()->orderBy('variante_id')->get() as $ligne) {
                $variante = Variante::where('id', $ligne->variante_id)->lockForUpdate()->first();
                $variante->decrement('stock_reserve', $ligne->quantite);
            }

            $commande->update(['statut' => 'annulee']);

            Activite::enregistrer(
                'commande.annulee',
                "a annulé la commande {$commande->reference}",
                $commande,
            );
        });

        return $commande->fresh('lignes');
    }

    private function lienWhatsapp(Commande $commande): string
    {
        $numero = preg_replace('/\D/', '', (string) Parametre::get('numero_whatsapp', ''));

        $lignesTexte = $commande->lignes->map(
            fn ($l) => "- {$l->libelle_produit} x{$l->quantite}"
        )->implode("\n");

        $montant = (int) round((float) $commande->montant_total);

        $message = "Bonjour, je souhaite commander :\n"
            . "{$lignesTexte}\n"
            . "Référence : {$commande->reference}\n"
            . 'Total : ' . number_format($montant, 0, ',', ' ') . " FCFA\n\n"
            . $this->instructionsPaiement($montant);

        return "https://wa.me/{$numero}?text=" . urlencode($message);
    }

    /**
     * Construit les instructions de paiement Mobile Money, code USSD déjà rempli
     * avec le montant exact — n'inclut que les moyens configurés par le vendeur.
     */
    private function instructionsPaiement(int $montant): string
    {
        $lignes = [];

        $orange = preg_replace('/\D/', '', (string) Parametre::get('numero_orange_money', ''));
        if ($orange !== '') {
            $lignes[] = "Orange Money : compose *144*10*{$orange}*{$montant}#";
        }

        $moov = preg_replace('/\D/', '', (string) Parametre::get('numero_moov_money', ''));
        if ($moov !== '') {
            $lignes[] = "Moov Money : compose *555*2*{$moov}*{$montant}#";
        }

        $wave = preg_replace('/\D/', '', (string) Parametre::get('numero_wave', ''));
        if ($wave !== '') {
            $lignes[] = "Wave : envoie à {$wave}";
        }

        if (empty($lignes)) {
            return '';
        }

        return "Moyens de paiement :\n" . implode("\n", $lignes);
    }
}