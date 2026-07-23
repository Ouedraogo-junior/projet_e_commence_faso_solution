<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('variante_valeur_attribut', function (Blueprint $table) {
            $table->id();
            $table->foreignId('variante_id')->constrained('variantes')->cascadeOnDelete();
            $table->foreignId('valeur_attribut_id')->constrained('valeurs_attributs')->cascadeOnDelete();
            $table->timestamps();

            // Une variante ne peut avoir qu'une seule valeur par attribut
            // (ex: pas 2 couleurs différentes pour la même variante).
            $table->unique(['variante_id', 'valeur_attribut_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('variante_valeur_attribut');
    }
};