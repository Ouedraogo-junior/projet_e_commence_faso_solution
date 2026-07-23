<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Parametre;
use Illuminate\Http\Request;

class ParametreController extends Controller
{
    public function index()
    {
        return Parametre::all();
    }

    public function update(Request $request, string $cle)
    {
        $data = $request->validate([
            'valeur' => ['required', 'string'],
        ]);

        Parametre::set($cle, $data['valeur']);

        return response()->json(['cle' => $cle, 'valeur' => $data['valeur']]);
    }
}