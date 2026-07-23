<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Commande extends Model
{
    protected $fillable = [
        'reference', 'nom_client', 'telephone_client', 'localisation',
        'montant_sous_total', 'frais_livraison', 'montant_total', 'statut',
        'reference_transaction', 'preuve_paiement_path',
        'expires_at', 'confirmed_at',
    ];

    protected $casts = [
        'montant_sous_total' => 'decimal:2',
        'frais_livraison' => 'decimal:2',
        'montant_total' => 'decimal:2',
        'expires_at' => 'datetime',
        'confirmed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Commande $commande) {
            if (empty($commande->reference)) {
                $commande->reference = self::genererReference();
            }
        });
    }

    /**
     * Génère une référence courte et unique, ex: CMD-20260723-4F9A2B.
     * Le suffixe aléatoire évite les collisions sous forte concurrence
     * (contrairement à un compteur séquentiel qui demanderait un verrou).
     */
    public static function genererReference(): string
    {
        do {
            $reference = 'CMD-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (self::where('reference', $reference)->exists());

        return $reference;
    }

    public function lignes(): HasMany
    {
        return $this->hasMany(CommandeLigne::class);
    }
}