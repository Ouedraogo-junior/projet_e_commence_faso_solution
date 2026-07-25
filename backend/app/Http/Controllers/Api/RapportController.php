<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Commande;
use App\Models\CommandeLigne;
use App\Models\Variante;
use Illuminate\Http\Request;

class RapportController extends Controller
{
    /**
     * Seuil en dessous duquel une variante est considérée en stock faible.
     * Pas encore configurable depuis l'interface, à ajuster ici si besoin.
     */
    private const SEUIL_STOCK_FAIBLE = 5;

    public function index(Request $request)
    {
        $data = $request->validate([
            'date_debut' => ['nullable', 'date'],
            'date_fin' => ['nullable', 'date'],
        ]);

        $requeteCommandes = Commande::query()
            ->when($data['date_debut'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($data['date_fin'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '<=', $date));

        // Revenus : uniquement les commandes confirmées, seul argent réellement encaissé.
        $revenuTotal = (clone $requeteCommandes)->where('statut', 'confirmee')->sum('montant_total');

        $compteurs = (clone $requeteCommandes)
            ->selectRaw('statut, COUNT(*) as total')
            ->groupBy('statut')
            ->pluck('total', 'statut');

        // Produits les plus vendus, basé sur les lignes des commandes confirmées de la période.
        $idsCommandesConfirmees = (clone $requeteCommandes)->where('statut', 'confirmee')->pluck('id');

        $ventes = CommandeLigne::whereIn('commande_id', $idsCommandesConfirmees)
            ->selectRaw('variante_id, SUM(quantite) as quantite_vendue, SUM(montant_ligne) as revenu')
            ->groupBy('variante_id')
            ->orderByDesc('quantite_vendue')
            ->limit(10)
            ->get();

        $variantesVendues = Variante::whereIn('id', $ventes->pluck('variante_id'))->get()->keyBy('id');

        $produitsPlusVendus = $ventes->map(function ($vente) use ($variantesVendues) {
            $variante = $variantesVendues->get($vente->variante_id);

            return [
                'variante_id' => $vente->variante_id,
                'produit_id' => $variante?->produit_id,
                'libelle' => $variante?->libelle ?? 'Produit supprimé',
                'quantite_vendue' => (int) $vente->quantite_vendue,
                'revenu' => (string) $vente->revenu,
            ];
        });

        // Stock faible : état actuel, indépendant de la période choisie ci-dessus.
        $stockFaible = Variante::with('produit:id,nom')
            ->where('statut', 'actif')
            ->whereRaw('(stock - stock_reserve) <= ?', [self::SEUIL_STOCK_FAIBLE])
            ->get()
            ->sortBy(fn ($v) => $v->stock_disponible)
            ->values()
            ->map(fn ($v) => [
                'variante_id' => $v->id,
                'produit_id' => $v->produit_id,
                'libelle' => $v->libelle,
                'stock_disponible' => $v->stock_disponible,
            ]);

        return response()->json([
            'revenus' => [
                'total' => (string) $revenuTotal,
                'nombre_confirmees' => (int) ($compteurs['confirmee'] ?? 0),
                'nombre_en_attente' => (int) ($compteurs['en_attente'] ?? 0),
                'nombre_expirees' => (int) ($compteurs['expiree'] ?? 0),
                'nombre_annulees' => (int) ($compteurs['annulee'] ?? 0),
            ],
            'produits_plus_vendus' => $produitsPlusVendus,
            'stock_faible' => $stockFaible,
            'seuil_stock_faible' => self::SEUIL_STOCK_FAIBLE,
        ]);
    }
}