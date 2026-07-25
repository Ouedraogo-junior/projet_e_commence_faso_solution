<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activite;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UtilisateurController extends Controller
{
    public function index()
    {
        return User::select('id', 'name', 'pseudo')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'pseudo' => ['required', 'string', 'max:255', 'unique:users,pseudo'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $utilisateur = User::create([
            'name' => $data['name'],
            'pseudo' => $data['pseudo'],
            'password' => Hash::make($data['password']),
        ]);

        Activite::enregistrer(
            'utilisateur.cree',
            "a créé le compte \"{$utilisateur->name}\" (@{$utilisateur->pseudo})",
            $utilisateur,
        );

        return response()->json($utilisateur->only('id', 'name', 'pseudo'), 201);
    }

    public function update(Request $request, User $utilisateur)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'pseudo' => [
                'sometimes', 'required', 'string', 'max:255',
                Rule::unique('users', 'pseudo')->ignore($utilisateur->id),
            ],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        if (! empty($data['password'])) {
            $data['password'] = Hash::make($data['password']);
        } else {
            unset($data['password']);
        }

        $utilisateur->update($data);

        return $utilisateur->only('id', 'name', 'pseudo');
    }

    public function destroy(Request $request, User $utilisateur)
    {
        // On ne peut pas se supprimer soi-même, ni supprimer le dernier compte
        // restant : ça bloquerait définitivement l'accès au backoffice.
        if ($request->user()->id === $utilisateur->id) {
            return response()->json(['message' => 'Tu ne peux pas supprimer ton propre compte.'], 422);
        }

        if (User::count() <= 1) {
            return response()->json(['message' => 'Impossible de supprimer le dernier utilisateur.'], 422);
        }

        $nom = $utilisateur->name;
        $pseudo = $utilisateur->pseudo;
        $utilisateur->delete();

        Activite::enregistrer('utilisateur.supprime', "a supprimé le compte \"{$nom}\" (@{$pseudo})");

        return response()->json(null, 204);
    }
}