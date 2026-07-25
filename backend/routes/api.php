<?php

use App\Http\Controllers\Api\AttributController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\CommandeController;
use App\Http\Controllers\Api\ParametreController;
use App\Http\Controllers\Api\ProduitController;
use App\Http\Controllers\Api\ProduitMediaController;
use App\Http\Controllers\Api\ValeurAttributController;
use App\Http\Controllers\Api\VarianteController;
use App\Http\Controllers\Api\UtilisateurController;
use App\Http\Controllers\Api\ActiviteController;
use App\Http\Controllers\Api\TableauDeBordController;
use App\Http\Controllers\Api\RapportController;
use Illuminate\Support\Facades\Route;

// --- Public : catalogue en lecture + création de commande par l'acheteur ---
Route::post('/login', [AuthController::class, 'login']);

Route::get('produits', [ProduitController::class, 'index']);
Route::get('produits/{produit}', [ProduitController::class, 'show']);
Route::get('categories', [CategorieController::class, 'index']);
Route::get('categories/{categorie}', [CategorieController::class, 'show']);

Route::post('/commandes', [CommandeController::class, 'store']);

Route::get('/parametres-publics', [ParametreController::class, 'publics']);

// --- Protégé (vendeur connecté) ---
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Backoffice — écriture uniquement, la lecture du catalogue est publique ci-dessus.
    Route::apiResource('categories', CategorieController::class)->except(['index', 'show']);
    Route::apiResource('attributs', AttributController::class);
    Route::post('attributs/{attribut}/valeurs', [ValeurAttributController::class, 'store']);
    Route::put('valeurs-attributs/{valeur}', [ValeurAttributController::class, 'update']);
    Route::delete('valeurs-attributs/{valeur}', [ValeurAttributController::class, 'destroy']);

    Route::apiResource('produits', ProduitController::class)->except(['index', 'show']);
    Route::post('produits/{produit}/variantes', [VarianteController::class, 'store']);
    Route::put('variantes/{variante}', [VarianteController::class, 'update']);
    Route::delete('variantes/{variante}', [VarianteController::class, 'destroy']);
    Route::post('produits/{produit}/medias', [ProduitMediaController::class, 'store']);
    Route::delete('medias/{media}', [ProduitMediaController::class, 'destroy']);

    // Commandes : consultation et actions réservées au vendeur.
    Route::get('commandes', [CommandeController::class, 'index']);
    Route::get('commandes/{commande}', [CommandeController::class, 'show']);
    Route::put('commandes/{commande}', [CommandeController::class, 'update']);
    Route::post('commandes/{commande}/confirmer', [CommandeController::class, 'confirmer']);
    Route::post('commandes/{commande}/annuler', [CommandeController::class, 'annuler']);

    // Paramètres configurables (durée de réservation, numéro WhatsApp...).
    Route::get('parametres', [ParametreController::class, 'index']);
    Route::put('parametres/{cle}', [ParametreController::class, 'update']);

    // Utilisateurs du backoffice.
    Route::get('utilisateurs', [UtilisateurController::class, 'index']);
    Route::post('utilisateurs', [UtilisateurController::class, 'store']);
    Route::put('utilisateurs/{utilisateur}', [UtilisateurController::class, 'update']);
    Route::delete('utilisateurs/{utilisateur}', [UtilisateurController::class, 'destroy']);

    // Journal d'activité.
    Route::get('activites', [ActiviteController::class, 'index']);

    // Statistiques du tableau de bord (une seule requête regroupée).
    Route::get('tableau-de-bord', [TableauDeBordController::class, 'index']);

    // Rapports : revenus, produits les plus vendus, stock faible.
    Route::get('rapports', [RapportController::class, 'index']);
});