<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('activites', function (Blueprint $table) {
            $table->id();
            // Nullable : si le compte de l'auteur est supprimé plus tard, on garde
            // quand même la trace de l'action (utilisateur_id passe à null).
            $table->foreignId('utilisateur_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action'); // ex: "commande.confirmee", "produit.cree"
            $table->string('description'); // texte prêt à afficher, ex: "a confirmé la commande CMD-..."
            $table->string('sujet_type')->nullable(); // ex: "Produit", "Commande"
            $table->unsignedBigInteger('sujet_id')->nullable();
            $table->timestamps();

            $table->index(['sujet_type', 'sujet_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activites');
    }
};