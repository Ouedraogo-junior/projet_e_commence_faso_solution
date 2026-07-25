<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Commande;

class TableauDeBordController extends Controller
{
    /**
     * Regroupe en une seule requête HTTP tout ce dont le tableau de bord a besoin
     * (au lieu de plusieurs appels séparés), pour éviter les allers-retours
     * inutiles — surtout sensible avec le serveur de développement PHP qui traite
     * les requêtes une par une.
     */
    public function index()
    {
        $compteurs = Commande::selectRaw('statut, COUNT(*) as total')
            ->whereIn('statut', ['en_attente', 'confirmee', 'expiree'])
            ->groupBy('statut')
            ->pluck('total', 'statut');

        $dernieresCommandes = Commande::with('lignes')
            ->orderByDesc('created_at')
            ->limit(8)
            ->get();

        return response()->json([
            'compteurs' => [
                'en_attente' => (int) ($compteurs['en_attente'] ?? 0),
                'confirmee' => (int) ($compteurs['confirmee'] ?? 0),
                'expiree' => (int) ($compteurs['expiree'] ?? 0),
            ],
            'dernieres_commandes' => $dernieresCommandes,
        ]);
    }
}