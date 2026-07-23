<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attributs', function (Blueprint $table) {
            $table->id();
            $table->string('nom'); // ex: "Couleur", "Taille"
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attributs');
    }
};