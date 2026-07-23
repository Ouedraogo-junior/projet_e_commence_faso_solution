<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Parametre extends Model
{
    protected $fillable = ['cle', 'valeur'];

    public static function get(string $cle, mixed $defaut = null): mixed
    {
        return self::where('cle', $cle)->value('valeur') ?? $defaut;
    }

    public static function set(string $cle, mixed $valeur): void
    {
        self::updateOrCreate(['cle' => $cle], ['valeur' => $valeur]);
    }
}