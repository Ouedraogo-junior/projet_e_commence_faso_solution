<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Variante extends Model
{
    protected $fillable = [
        'produit_id', 'sku', 'prix', 'stock', 'stock_reserve', 'statut',
    ];

    protected $casts = [
        'prix' => 'decimal:2',
    ];

    // Sans ça, produit.nom n'apparaît nulle part en JSON... mais SURTOUT : Eloquent
    // sérialise automatiquement toute relation chargée. Comme "produit" est chargé
    // ici (pour calculer libelle() sans requête N+1) et que Produit calcule à son
    // tour prix_min/prix_max via ses propres variantes, ça créait une boucle infinie
    // variante→produit→variantes→variante→produit→... jusqu'à épuisement mémoire.
    // On la cache du JSON (elle reste utilisable en PHP dans l'accesseur libelle()).
    protected $hidden = ['produit'];

    protected $appends = ['stock_disponible', 'libelle'];

    public function produit(): BelongsTo
    {
        return $this->belongsTo(Produit::class);
    }

    public function valeursAttributs(): BelongsToMany
    {
        return $this->belongsToMany(ValeurAttribut::class, 'variante_valeur_attribut');
    }

    /**
     * Médias spécifiques à cette variante (ex: le produit dans son coloris "Rouge").
     */
    public function medias(): HasMany
    {
        return $this->hasMany(ProduitMedia::class)->orderBy('ordre');
    }

    public function images(): HasMany
    {
        return $this->medias()->where('type', 'image');
    }

    public function videos(): HasMany
    {
        return $this->medias()->where('type', 'video');
    }

    public function commandeLignes(): HasMany
    {
        return $this->hasMany(CommandeLigne::class);
    }

    /**
     * Stock réellement disponible à l'achat = stock physique - quantité déjà réservée
     * par des commandes en attente non expirées sur cette variante précise.
     */
    protected function stockDisponible(): Attribute
    {
        return Attribute::get(fn () => max(0, $this->stock - $this->stock_reserve));
    }

    /**
     * Libellé lisible, ex: "T-shirt col rond — Rouge / M".
     * Pour un produit sans variante réelle (simple), retourne juste le nom du produit.
     */
    protected function libelle(): Attribute
    {
        return Attribute::get(function () {
            $options = $this->valeursAttributs->pluck('valeur')->implode(' / ');

            return $options !== ''
                ? "{$this->produit->nom} — {$options}"
                : $this->produit->nom;
        });
    }
}