<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Attribut extends Model
{
    protected $fillable = ['nom'];

    public function valeurs(): HasMany
    {
        return $this->hasMany(ValeurAttribut::class)->orderBy('ordre');
    }
}