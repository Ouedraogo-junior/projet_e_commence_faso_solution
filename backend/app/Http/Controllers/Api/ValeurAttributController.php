<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attribut;
use App\Models\ValeurAttribut;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ValeurAttributController extends Controller
{
    public function store(Request $request, Attribut $attribut)
    {
        $data = $request->validate([
            'valeur' => [
                'required', 'string', 'max:255',
                Rule::unique('valeurs_attributs', 'valeur')->where('attribut_id', $attribut->id),
            ],
            'ordre' => ['nullable', 'integer', 'min:0'],
        ]);

        $valeur = $attribut->valeurs()->create($data);

        return response()->json($valeur, 201);
    }

    public function update(Request $request, ValeurAttribut $valeur)
    {
        $data = $request->validate([
            'valeur' => [
                'sometimes', 'required', 'string', 'max:255',
                Rule::unique('valeurs_attributs', 'valeur')
                    ->where('attribut_id', $valeur->attribut_id)
                    ->ignore($valeur->id),
            ],
            'ordre' => ['nullable', 'integer', 'min:0'],
        ]);

        $valeur->update($data);

        return $valeur;
    }

    public function destroy(ValeurAttribut $valeur)
    {
        // ⚠️ Si des variantes utilisent cette valeur, le lien est supprimé (cascade en
        // base sur variante_valeur_attribut) mais la variante elle-même est conservée —
        // elle perd juste cette étiquette (ex: "Rouge" disparaît de sa combinaison).
        $valeur->delete();

        return response()->json(null, 204);
    }
}