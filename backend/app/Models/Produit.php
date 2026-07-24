<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Produit extends Model
{
    use HasFactory;

    protected $fillable = [
        'categorie_id', 'nom', 'slug', 'description', 'statut',
    ];

    // Sans ça, prix_min/prix_max n'apparaissent jamais dans les réponses JSON.
    protected $appends = ['prix_min', 'prix_max'];

    public function categorie(): BelongsTo
    {
        return $this->belongsTo(Categorie::class);
    }

    /**
     * Médias généraux du produit (non liés à une variante précise).
     * Les médias spécifiques à une couleur sont sur Variante::medias().
     */
    public function medias(): HasMany
    {
        return $this->hasMany(ProduitMedia::class)->whereNull('variante_id')->orderBy('ordre');
    }

    public function images(): HasMany
    {
        return $this->medias()->where('type', 'image');
    }

    public function videos(): HasMany
    {
        return $this->medias()->where('type', 'video');
    }

    public function variantes(): HasMany
    {
        return $this->hasMany(Variante::class);
    }

    /**
     * Fourchette de prix affichable au catalogue, ex: "à partir de 2 500 FCFA"
     * quand les variantes ont des prix différents.
     */
    protected function prixMin(): Attribute
    {
        return Attribute::get(fn () => $this->variantes->min('prix'));
    }

    protected function prixMax(): Attribute
    {
        return Attribute::get(fn () => $this->variantes->max('prix'));
    }
}