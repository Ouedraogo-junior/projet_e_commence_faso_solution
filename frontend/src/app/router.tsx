// frontend/src/app/router.tsx

import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Accueil from '../features/catalogue/pages/Accueil'
import FicheProduit from '../features/catalogue/pages/FicheProduit'
import { PageIntrouvable } from '../shared/components/PageIntrouvable'

// Pages à venir, ajoutées au fur et à mesure :
// import Panier from '../features/panier/pages/Panier'
// import Confirmation from '../features/commandes/pages/Confirmation'
// import Connexion from '../features/auth/pages/Connexion'
// import Dashboard from '../features/vendeur/pages/Dashboard'
// import { RouteProtegee } from '../features/auth/RouteProtegee'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- Public --- */}
        <Route path="/" element={<Accueil />} />
        <Route path="/produits/:id" element={<FicheProduit />} />
        {/* <Route path="/panier" element={<Panier />} /> */}
        {/* <Route path="/confirmation/:reference" element={<Confirmation />} /> */}

        {/* --- Backoffice --- */}
        {/* <Route path="/vendeur/connexion" element={<Connexion />} /> */}
        {/*
        <Route
          path="/vendeur/tableau-de-bord"
          element={
            <RouteProtegee>
              <Dashboard />
            </RouteProtegee>
          }
        />
        */}

        <Route path="*" element={<PageIntrouvable />} />
      </Routes>
    </BrowserRouter>
  )
}