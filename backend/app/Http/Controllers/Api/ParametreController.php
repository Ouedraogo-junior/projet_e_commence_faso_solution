<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Parametre;
use Illuminate\Http\Request;

class ParametreController extends Controller
{
    /**
     * Sous-ensemble public des paramètres, pour le bouton de contact WhatsApp
     * général affiché aux visiteurs (pas de compte requis). N'expose que ce qui
     * est sans risque à rendre public — jamais duree_reservation_minutes ou
     * d'éventuels futurs réglages internes.
     */
    public function publics()
    {
        return response()->json([
            'numero_whatsapp' => Parametre::get('numero_whatsapp', ''),
        ]);
    }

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