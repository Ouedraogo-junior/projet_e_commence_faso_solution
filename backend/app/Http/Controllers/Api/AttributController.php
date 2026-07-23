<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attribut;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AttributController extends Controller
{
    public function index()
    {
        return Attribut::with('valeurs')->orderBy('nom')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255', 'unique:attributs,nom'],
        ]);

        $attribut = Attribut::create($data);

        return response()->json($attribut, 201);
    }

    public function show(Attribut $attribut)
    {
        return $attribut->load('valeurs');
    }

    public function update(Request $request, Attribut $attribut)
    {
        $data = $request->validate([
            'nom' => ['required', 'string', 'max:255', Rule::unique('attributs', 'nom')->ignore($attribut->id)],
        ]);

        $attribut->update($data);

        return $attribut;
    }

    public function destroy(Attribut $attribut)
    {
        // Supprime aussi ses valeurs (cascade en base, voir migration valeurs_attributs).
        $attribut->delete();

        return response()->json(null, 204);
    }
}