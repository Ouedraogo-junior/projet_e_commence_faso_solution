<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Parametre;
use Illuminate\Http\Request;

class ParametreController extends Controller
{
    /**
     * Sous-ensemble public des paramètres — bouton WhatsApp général et instructions
     * de paiement Mobile Money affichées à l'acheteur. N'expose que ce qui est sans
     * risque à rendre public — jamais duree_reservation_minutes ou de futurs réglages
     * internes. Un numéro Mobile Money public n'est pas plus sensible qu'un numéro
     * affiché sur une pancarte de boutique.
     */
    public function publics()
    {
        return response()->json([
            'numero_whatsapp' => Parametre::get('numero_whatsapp', ''),
            'numero_orange_money' => Parametre::get('numero_orange_money', ''),
            'numero_moov_money' => Parametre::get('numero_moov_money', ''),
            'numero_wave' => Parametre::get('numero_wave', ''),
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