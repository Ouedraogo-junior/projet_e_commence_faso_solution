<?php

namespace Database\Seeders;

use App\Models\Attribut;
use App\Models\Categorie;
use App\Models\Produit;
use App\Models\ProduitMedia;
use App\Models\ValeurAttribut;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CatalogueDemoSeeder extends Seeder
{
    public function run(): void
    {
        // --- Catégories ---
        $categories = [];
        foreach (['Vêtements', 'Épicerie', 'Artisanat', 'Beauté', 'Maison'] as $i => $nom) {
            $categories[$nom] = Categorie::firstOrCreate(
                ['slug' => Str::slug($nom)],
                ['nom' => $nom, 'ordre' => $i],
            );
        }

        // --- Attributs et valeurs ---
        $couleur = Attribut::firstOrCreate(['nom' => 'Couleur']);
        $valeursCouleur = [];
        foreach (['Rouge', 'Bleu', 'Noir', 'Blanc', 'Vert'] as $i => $nom) {
            $valeursCouleur[$nom] = ValeurAttribut::firstOrCreate(
                ['attribut_id' => $couleur->id, 'valeur' => $nom],
                ['ordre' => $i],
            );
        }

        $taille = Attribut::firstOrCreate(['nom' => 'Taille']);
        $valeursTaille = [];
        foreach (['S', 'M', 'L', 'XL'] as $i => $nom) {
            $valeursTaille[$nom] = ValeurAttribut::firstOrCreate(
                ['attribut_id' => $taille->id, 'valeur' => $nom],
                ['ordre' => $i],
            );
        }

        // --- Produits ---

        // Couleur + Taille
        $this->creerProduit(
            nom: 'T-shirt col rond',
            categorie: $categories['Vêtements'],
            description: 'T-shirt en coton doux, coupe unisexe, idéal pour un usage quotidien.',
            couleurPlaceholder: '9e3d00',
            variantes: [
                ['prix' => 5000, 'stock' => 20, 'valeurs' => [$valeursCouleur['Rouge'], $valeursTaille['S']]],
                ['prix' => 5000, 'stock' => 15, 'valeurs' => [$valeursCouleur['Rouge'], $valeursTaille['M']]],
                ['prix' => 5000, 'stock' => 10, 'valeurs' => [$valeursCouleur['Bleu'], $valeursTaille['M']]],
                ['prix' => 5000, 'stock' => 8, 'valeurs' => [$valeursCouleur['Bleu'], $valeursTaille['L']]],
            ],
        );

        $this->creerProduit(
            nom: 'Robe wax imprimée',
            categorie: $categories['Vêtements'],
            description: 'Robe confectionnée en tissu wax authentique, motifs colorés, coupe ajustée.',
            couleurPlaceholder: '9f402d',
            variantes: [
                ['prix' => 15000, 'stock' => 6, 'valeurs' => [$valeursCouleur['Noir'], $valeursTaille['M']]],
                ['prix' => 15000, 'stock' => 4, 'valeurs' => [$valeursCouleur['Noir'], $valeursTaille['L']]],
                ['prix' => 15000, 'stock' => 5, 'valeurs' => [$valeursCouleur['Rouge'], $valeursTaille['M']]],
            ],
        );

        // Taille seule
        $this->creerProduit(
            nom: 'Sandales en cuir artisanal',
            categorie: $categories['Vêtements'],
            description: 'Sandales fabriquées à la main par des artisans locaux, cuir véritable.',
            couleurPlaceholder: '7c2e00',
            variantes: [
                ['prix' => 8000, 'stock' => 5, 'valeurs' => [$valeursTaille['S']]],
                ['prix' => 8000, 'stock' => 7, 'valeurs' => [$valeursTaille['M']]],
                ['prix' => 8000, 'stock' => 3, 'valeurs' => [$valeursTaille['L']]],
                ['prix' => 8000, 'stock' => 0, 'valeurs' => [$valeursTaille['XL']]], // rupture sur cette taille
            ],
        );

        // Couleur seule
        $this->creerProduit(
            nom: 'Tissu Faso Danfani',
            categorie: $categories['Artisanat'],
            description: 'Tissu tissé à la main, motifs traditionnels burkinabè, 100% coton.',
            couleurPlaceholder: '966e00',
            variantes: [
                ['prix' => 12500, 'stock' => 12, 'valeurs' => [$valeursCouleur['Rouge']]],
                ['prix' => 12500, 'stock' => 9, 'valeurs' => [$valeursCouleur['Bleu']]],
                ['prix' => 12500, 'stock' => 6, 'valeurs' => [$valeursCouleur['Vert']]],
            ],
        );

        // Produits simples, sans option
        $this->creerProduit(
            nom: 'Panier tressé Gorom-Gorom',
            categorie: $categories['Artisanat'],
            description: 'Panier tressé à la main, motifs géométriques traditionnels.',
            couleurPlaceholder: '775600',
            variantes: [['prix' => 7800, 'stock' => 10, 'valeurs' => []]],
        );

        $this->creerProduit(
            nom: 'Beurre de karité bio',
            categorie: $categories['Beauté'],
            description: 'Beurre de karité 100% pur et naturel, pressé à froid.',
            couleurPlaceholder: '594238',
            variantes: [['prix' => 2500, 'stock' => 50, 'valeurs' => []]],
        );

        $this->creerProduit(
            nom: 'Savon noir artisanal',
            categorie: $categories['Beauté'],
            description: 'Savon noir traditionnel, fabriqué à base de karité et de plantes locales.',
            couleurPlaceholder: '191c1d',
            variantes: [['prix' => 1500, 'stock' => 30, 'valeurs' => []]],
        );

        $this->creerProduit(
            nom: 'Riz local 5kg',
            categorie: $categories['Épicerie'],
            description: 'Riz cultivé localement, sac de 5kg.',
            couleurPlaceholder: 'c64f00',
            variantes: [['prix' => 4500, 'stock' => 100, 'valeurs' => []]],
        );

        // Volontairement en rupture totale, pour tester cet état dans le frontend.
        $this->creerProduit(
            nom: 'Bissap séché 500g',
            categorie: $categories['Épicerie'],
            description: "Fleurs d'hibiscus séchées, qualité supérieure, sachet de 500g.",
            couleurPlaceholder: '732010',
            variantes: [['prix' => 1200, 'stock' => 0, 'valeurs' => []]],
        );
    }

    /**
     * @param  array<int, array{prix: int, stock: int, valeurs: array<\App\Models\ValeurAttribut>}>  $variantes
     */
    private function creerProduit(
        string $nom,
        Categorie $categorie,
        string $description,
        string $couleurPlaceholder,
        array $variantes,
    ): void {
        $produit = Produit::firstOrCreate(
            ['slug' => Str::slug($nom)],
            [
                'nom' => $nom,
                'categorie_id' => $categorie->id,
                'description' => $description,
                'statut' => 'actif',
            ],
        );

        // Ne recrée pas variantes/média si le produit existait déjà — rend le
        // seeder rejouable sans dupliquer si on relance `db:seed` plusieurs fois.
        if ($produit->variantes()->exists()) {
            return;
        }

        foreach ($variantes as $data) {
            $variante = $produit->variantes()->create([
                'prix' => $data['prix'],
                'stock' => $data['stock'],
            ]);

            if (! empty($data['valeurs'])) {
                $variante->valeursAttributs()->sync(collect($data['valeurs'])->pluck('id'));
            }
        }

        // Image placeholder (couleur de marque), en attendant de vraies photos
        // uploadées via l'API média du backoffice.
        ProduitMedia::create([
            'produit_id' => $produit->id,
            'type' => 'image',
            'source' => 'externe',
            'chemin' => "https://placehold.co/600x600/{$couleurPlaceholder}/ffffff?text=" . urlencode($nom),
            'ordre' => 0,
        ]);
    }
}