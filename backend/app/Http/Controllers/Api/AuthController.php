<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $data = $request->validate([
            'pseudo' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('pseudo', $data['pseudo'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'pseudo' => ['Identifiants incorrects.'],
            ]);
        }

        // Un seul token actif à la fois : simple et suffisant pour un backoffice
        // mono-vendeur (une nouvelle connexion invalide l'ancienne session).
        $user->tokens()->delete();

        $token = $user->createToken('backoffice')->plainTextToken;

        return response()->json([
            'user' => $user->only('id', 'name', 'pseudo'),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Déconnecté.']);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->only('id', 'name', 'pseudo'));
    }
}