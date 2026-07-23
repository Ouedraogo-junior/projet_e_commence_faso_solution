<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use App\Models\ProduitMedia;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ProduitMediaController extends Controller
{
    /**
     * Ajoute un média (image ou vidéo) à un produit, ou à une variante précise
     * via `variante_id` (ex: photo du produit dans le coloris "Rouge").
     * Envoie soit `fichier` (upload), soit `url` (lien externe) — l'un des deux.
     */
    public function store(Request $request, Produit $produit)
    {
        $data = $request->validate([
            'type' => ['required', 'in:image,video'],
            'variante_id' => ['nullable', 'exists:variantes,id'],
            'ordre' => ['nullable', 'integer', 'min:0'],
            'fichier' => ['required_without:url', 'nullable', 'file', 'mimes:jpg,jpeg,png,webp,mp4,mov,avi', 'max:20480'],
            'url' => ['required_without:fichier', 'nullable', 'url'],
            'miniature_url' => ['nullable', 'url'],
        ]);

        if ($request->hasFile('fichier')) {
            $chemin = $request->file('fichier')->store('produits/' . $produit->id, 'public');
            $source = 'local';
        } else {
            $chemin = $data['url'];
            $source = 'externe';
        }

        $media = ProduitMedia::create([
            'produit_id' => $produit->id,
            'variante_id' => $data['variante_id'] ?? null,
            'type' => $data['type'],
            'source' => $source,
            'chemin' => $chemin,
            'miniature' => $data['miniature_url'] ?? null,
            'ordre' => $data['ordre'] ?? 0,
        ]);

        return response()->json($media, 201);
    }

    public function destroy(ProduitMedia $media)
    {
        if ($media->source === 'local') {
            Storage::disk('public')->delete($media->chemin);
        }

        $media->delete();

        return response()->json(null, 204);
    }
}