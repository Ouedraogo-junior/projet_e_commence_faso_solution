<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('produit_media', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produit_id')->constrained('produits')->cascadeOnDelete();
            // Nullable : si renseigné, le média est spécifique à cette variante
            // (ex: photo/vidéo du produit dans le coloris "Rouge"). Sinon, média général.
            $table->foreignId('variante_id')->nullable()->constrained('variantes')->nullOnDelete();
            $table->enum('type', ['image', 'video']);
            // 'local' : fichier uploadé et stocké sur le serveur (storage/app/public/...).
            // 'externe' : lien vers une vidéo hébergée ailleurs (YouTube, Vimeo...),
            // utile pour éviter d'alourdir l'hébergement avec des fichiers vidéo lourds.
            $table->enum('source', ['local', 'externe'])->default('local');
            // Chemin local (storage) ou URL externe, selon la valeur de `source`.
            $table->string('chemin');
            // Miniature à afficher avant lecture (surtout utile pour les vidéos).
            $table->string('miniature')->nullable();
            $table->unsignedInteger('ordre')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('produit_media');
    }
};