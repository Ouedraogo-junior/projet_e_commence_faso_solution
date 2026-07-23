<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Categorie;
use Illuminate\Http\Request;

class CategorieController extends Controller
{
    public function index()
    {
        return Categorie::with('enfants')->whereNull('parent_id')->orderBy('ordre')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'ordre' => ['nullable', 'integer', 'min:0'],
        ]);

        $data['slug'] = $this->slugUnique($data['nom']);

        return response()->json(Categorie::create($data), 201);
    }

    public function show(Categorie $categorie)
    {
        return $categorie->load('enfants', 'produits');
    }

    public function update(Request $request, Categorie $categorie)
    {
        $data = $request->validate([
            'nom' => ['sometimes', 'required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'ordre' => ['nullable', 'integer', 'min:0'],
        ]);

        if (isset($data['nom']) && $data['nom'] !== $categorie->nom) {
            $data['slug'] = $this->slugUnique($data['nom'], $categorie->id);
        }

        $categorie->update($data);

        return $categorie;
    }

    public function destroy(Categorie $categorie)
    {
        // Les produits liés ne sont pas supprimés (categorie_id passe à null,
        // voir migration produits : nullOnDelete).
        $categorie->delete();

        return response()->json(null, 204);
    }

    private function slugUnique(string $nom, ?int $ignoreId = null): string
    {
        $base = \Illuminate\Support\Str::slug($nom);
        $slug = $base;
        $i = 1;

        while (
            Categorie::where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-" . ++$i;
        }

        return $slug;
    }
}