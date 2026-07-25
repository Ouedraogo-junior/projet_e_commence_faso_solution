// frontend/src/app/router.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Accueil from '../features/catalogue/pages/Accueil'
import FicheProduit from '../features/catalogue/pages/FicheProduit'
import CategoriesListe from '../features/catalogue/pages/CategoriesListe'
import Panier from '../features/panier/pages/Panier'
import Confirmation from '../features/commandes/pages/Confirmation'
import Connexion from '../features/auth/pages/Connexion'
import Dashboard from '../features/vendeur/pages/Dashboard'
import Produits from '../features/vendeur/pages/Produits'
import ProduitCreer from '../features/vendeur/pages/ProduitCreer'
import ProduitModifier from '../features/vendeur/pages/ProduitModifier'
import Commandes from '../features/vendeur/pages/Commandes'
import CommandeDetail from '../features/vendeur/pages/CommandeDetail'
import Parametres from '../features/vendeur/pages/Parametres'
import Rapports from '../features/vendeur/pages/Rapports'
import { RouteProtegee } from '../features/auth/RouteProtegee'
import { PageIntrouvable } from '../shared/components/PageIntrouvable'
import { ScrollToTop } from '../shared/components/ScrollToTop'

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* --- Public --- */}
        <Route path="/" element={<Accueil />} />
        <Route path="/produits/:id" element={<FicheProduit />} />
        <Route path="/categories" element={<CategoriesListe />} />
        <Route path="/panier" element={<Panier />} />
        <Route path="/confirmation" element={<Confirmation />} />

        {/* --- Backoffice --- */}
        <Route path="/vendeur/connexion" element={<Connexion />} />
        <Route
          path="/vendeur/tableau-de-bord"
          element={
            <RouteProtegee>
              <Dashboard />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/produits"
          element={
            <RouteProtegee>
              <Produits />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/produits/nouveau"
          element={
            <RouteProtegee>
              <ProduitCreer />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/produits/:id/modifier"
          element={
            <RouteProtegee>
              <ProduitModifier />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/commandes"
          element={
            <RouteProtegee>
              <Commandes />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/commandes/:id"
          element={
            <RouteProtegee>
              <CommandeDetail />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/parametres"
          element={
            <RouteProtegee>
              <Parametres />
            </RouteProtegee>
          }
        />
        <Route
          path="/vendeur/rapports"
          element={
            <RouteProtegee>
              <Rapports />
            </RouteProtegee>
          }
        />

        <Route path="*" element={<PageIntrouvable />} />
      </Routes>
    </BrowserRouter>
  )
}