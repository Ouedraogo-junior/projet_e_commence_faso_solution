<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('valeurs_attributs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('attribut_id')->constrained('attributs')->cascadeOnDelete();
            $table->string('valeur'); // ex: "Rouge", "M"
            $table->unsignedInteger('ordre')->default(0);
            $table->timestamps();

            $table->unique(['attribut_id', 'valeur']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('valeurs_attributs');
    }
};