<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ValeurAttribut extends Model
{
    protected $table = 'valeurs_attributs';

    protected $fillable = ['attribut_id', 'valeur', 'ordre'];

    public function attribut(): BelongsTo
    {
        return $this->belongsTo(Attribut::class);
    }

    public function variantes(): BelongsToMany
    {
        return $this->belongsToMany(Variante::class, 'variante_valeur_attribut');
    }
}