<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CommandeLigne extends Model
{
    protected $table = 'commande_lignes';

    protected $fillable = [
        'commande_id', 'variante_id', 'quantite', 'prix_unitaire', 'montant_ligne', 'libelle_produit',
    ];

    protected $casts = [
        'prix_unitaire' => 'decimal:2',
        'montant_ligne' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::creating(function (CommandeLigne $ligne) {
            if (empty($ligne->libelle_produit) && $ligne->variante_id) {
                $ligne->libelle_produit = Variante::find($ligne->variante_id)?->libelle;
            }
        });
    }

    public function commande(): BelongsTo
    {
        return $this->belongsTo(Commande::class);
    }

    public function variante(): BelongsTo
    {
        return $this->belongsTo(Variante::class);
    }
}