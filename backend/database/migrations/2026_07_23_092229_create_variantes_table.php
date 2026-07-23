<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('variantes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produit_id')->constrained('produits')->cascadeOnDelete();
            // Nullable : un produit "simple" peut n'avoir qu'une seule variante sans SKU défini.
            $table->string('sku')->nullable()->unique();
            $table->decimal('prix', 10, 2);
            // Stock physique total de cette variante précise.
            $table->unsignedInteger('stock')->default(0);
            // Quantité bloquée par des commandes "en_attente" non expirées sur cette variante.
            $table->unsignedInteger('stock_reserve')->default(0);
            $table->enum('statut', ['actif', 'inactif'])->default('actif');
            $table->timestamps();

            $table->index('statut');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('variantes');
    }
};