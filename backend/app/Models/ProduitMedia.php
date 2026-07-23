<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class ProduitMedia extends Model
{
    protected $table = 'produit_media';

    protected $fillable = [
        'produit_id', 'variante_id', 'type', 'source', 'chemin', 'miniature', 'ordre',
    ];

    protected $appends = ['url'];

    public function produit(): BelongsTo
    {
        return $this->belongsTo(Produit::class);
    }

    public function variante(): BelongsTo
    {
        return $this->belongsTo(Variante::class);
    }

    /**
     * URL directement utilisable par le frontend, que le média soit un fichier
     * uploadé (stockage local) ou un lien externe (YouTube, Vimeo...).
     */
    protected function url(): Attribute
    {
        return Attribute::get(fn () => $this->source === 'externe'
            ? $this->chemin
            : Storage::disk('public')->url($this->chemin));
    }
}