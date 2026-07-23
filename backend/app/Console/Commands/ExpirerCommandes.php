<?php

namespace App\Console\Commands;

use App\Models\Commande;
use App\Models\Variante;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExpirerCommandes extends Command
{
    protected $signature = 'commandes:expirer';

    protected $description = 'Expire les commandes en attente dont le délai de réservation est dépassé, et libère le stock réservé de chaque ligne.';

    public function handle(): void
    {
        $commandes = Commande::where('statut', 'en_attente')
            ->where('expires_at', '<', now())
            ->get();

        foreach ($commandes as $commande) {
            DB::transaction(function () use ($commande) {
                foreach ($commande->lignes()->orderBy('variante_id')->get() as $ligne) {
                    $variante = Variante::where('id', $ligne->variante_id)->lockForUpdate()->first();

                    if ($variante) {
                        $variante->decrement('stock_reserve', $ligne->quantite);
                    }
                }

                $commande->update(['statut' => 'expiree']);
            });
        }

        $this->info($commandes->count() . ' commande(s) expirée(s).');
    }
}