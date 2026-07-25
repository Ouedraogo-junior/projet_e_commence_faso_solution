<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Activite extends Model
{
    protected $fillable = ['utilisateur_id', 'action', 'description', 'sujet_type', 'sujet_id'];

    public function utilisateur(): BelongsTo
    {
        return $this->belongsTo(User::class, 'utilisateur_id');
    }

    /**
     * Enregistre une action dans le journal, attribuée à l'utilisateur actuellement
     * connecté. À appeler depuis les contrôleurs juste après une action sensible.
     */
    public static function enregistrer(string $action, string $description, ?Model $sujet = null): void
    {
        self::create([
            'utilisateur_id' => auth()->id(),
            'action' => $action,
            'description' => $description,
            'sujet_type' => $sujet ? class_basename($sujet) : null,
            'sujet_id' => $sujet?->id,
        ]);
    }
}