<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProduitController extends Controller
{
    public function index(Request $request)
    {
        return Produit::with(['categorie', 'variantes.valeursAttributs', 'variantes.produit', 'images'])
            ->when($request->filled('categorie_id'), fn ($q) => $q->where('categorie_id', $request->categorie_id))
            ->when($request->filled('statut'), fn ($q) => $q->where('statut', $request->statut))
            ->orderBy('nom')
            ->paginate(20);
    }

    /**
     * Crée un produit avec toutes ses variantes en une seule requête.
     * Payload attendu :
     * {
     *   "nom": "T-shirt col rond",
     *   "categorie_id": 1,
     *   "variantes": [
     *     { "prix": 5000, "stock": 20, "valeurs_attributs": [1, 4] },
     *     { "prix": 5000, "stock": 15, "valeurs_attributs": [2, 4] }
     *   ]
     * }
     */
    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'categorie_id' => ['nullable', 'exists:categories,id'],
            'statut' => ['nullable', 'in:actif,inactif'],
            'variantes' => ['required', 'array', 'min:1'],
            'variantes.*.sku' => ['nullable', 'string', 'max:255'],
            'variantes.*.prix' => ['required', 'numeric', 'min:0'],
            'variantes.*.stock' => ['required', 'integer', 'min:0'],
            'variantes.*.valeurs_attributs' => ['nullable', 'array'],
            'variantes.*.valeurs_attributs.*' => ['exists:valeurs_attributs,id'],
        ]);

        $produit = DB::transaction(function () use ($data) {
            $produit = Produit::create([
                'nom' => $data['nom'],
                'slug' => $this->slugUnique($data['nom']),
                'description' => $data['description'] ?? null,
                'categorie_id' => $data['categorie_id'] ?? null,
                'statut' => $data['statut'] ?? 'actif',
            ]);

            foreach ($data['variantes'] as $v) {
                $variante = $produit->variantes()->create([
                    'sku' => $v['sku'] ?? null,
                    'prix' => $v['prix'],
                    'stock' => $v['stock'],
                ]);

                if (! empty($v['valeurs_attributs'])) {
                    $variante->valeursAttributs()->sync($v['valeurs_attributs']);
                }
            }

            return $produit;
        });

        Activite::enregistrer('produit.cree', "a créé le produit \"{$produit->nom}\"", $produit);

        return response()->json($produit->load('variantes.valeursAttributs'), 201);
    }

    public function show(Produit $produit)
    {
        return $produit->load(['categorie', 'variantes.valeursAttributs', 'variantes.produit', 'images', 'videos']);
    }

    public function update(Request $request, Produit $produit)
    {
        $data = $request->validate([
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'categorie_id' => ['nullable', 'exists:categories,id'],
            'statut' => ['nullable', 'in:actif,inactif'],
        ]);

        if (isset($data['nom']) && $data['nom'] !== $produit->nom) {
            $data['slug'] = $this->slugUnique($data['nom'], $produit->id);
        }

        $produit->update($data);

        Activite::enregistrer('produit.modifie', "a modifié le produit \"{$produit->nom}\"", $produit);

        return $produit;
    }

    public function destroy(Produit $produit)
    {
        // Cascade en base : supprime aussi ses variantes et médias.
        // Sera bloqué si une de ses variantes a déjà des commandes (contrainte
        // volontaire sur commandes.variante_id) — utilise plutôt `statut: inactif`
        // via update() dans ce cas, pour ne pas perdre l'historique.
        $nom = $produit->nom;
        $produit->delete();

        Activite::enregistrer('produit.supprime', "a supprimé le produit \"{$nom}\"");

        return response()->json(null, 204);
    }

    private function slugUnique(string $nom, ?int $ignoreId = null): string
    {
        $base = Str::slug($nom);
        $slug = $base;
        $i = 1;

        while (
            Produit::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-" . ++$i;
        }

        return $slug;
    }
}