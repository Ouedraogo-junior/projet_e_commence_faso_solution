<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use App\Models\Variante;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class VarianteController extends Controller
{
    /**
     * Ajoute une nouvelle variante à un produit existant
     * (ex: une nouvelle couleur arrivée après coup).
     */
    public function store(Request $request, Produit $produit)
    {
        $data = $request->validate([
            'sku' => ['nullable', 'string', 'max:255', 'unique:variantes,sku'],
            'prix' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'statut' => ['nullable', 'in:actif,inactif'],
            'valeurs_attributs' => ['nullable', 'array'],
            'valeurs_attributs.*' => ['exists:valeurs_attributs,id'],
        ]);

        $variante = $produit->variantes()->create([
            'sku' => $data['sku'] ?? null,
            'prix' => $data['prix'],
            'stock' => $data['stock'],
            'statut' => $data['statut'] ?? 'actif',
        ]);

        if (! empty($data['valeurs_attributs'])) {
            $variante->valeursAttributs()->sync($data['valeurs_attributs']);
        }

        return response()->json($variante->load('valeursAttributs'), 201);
    }

    public function update(Request $request, Variante $variante)
    {
        $data = $request->validate([
            'sku' => ['nullable', 'string', 'max:255', Rule::unique('variantes', 'sku')->ignore($variante->id)],
            'prix' => ['sometimes', 'required', 'numeric', 'min:0'],
            'stock' => ['sometimes', 'required', 'integer', 'min:0'],
            'statut' => ['nullable', 'in:actif,inactif'],
            'valeurs_attributs' => ['nullable', 'array'],
            'valeurs_attributs.*' => ['exists:valeurs_attributs,id'],
        ]);

        $variante->update(collect($data)->except('valeurs_attributs')->toArray());

        if (array_key_exists('valeurs_attributs', $data)) {
            $variante->valeursAttributs()->sync($data['valeurs_attributs'] ?? []);
        }

        return $variante->load('valeursAttributs');
    }

    public function destroy(Variante $variante)
    {
        // ⚠️ Échoue si des commandes existent déjà sur cette variante (contrainte de
        // clé étrangère volontaire, pour préserver l'historique). Utilise plutôt
        // update() avec `statut: inactif` pour la retirer de la vente sans la supprimer.
        $variante->delete();

        return response()->json(null, 204);
    }
}