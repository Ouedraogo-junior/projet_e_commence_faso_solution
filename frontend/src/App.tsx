import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ToastProvider } from './context/ToastContext'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
// RouteProtegee sera importé ici quand on ajoutera les routes backoffice

// Pages à venir, ajoutées au fur et à mesure :
// import Accueil from './pages/Accueil'
// import FicheProduit from './pages/FicheProduit'
// import Panier from './pages/Panier'
// import Confirmation from './pages/Confirmation'
// import ConnexionVendeur from './pages/vendeur/Connexion'
// import DashboardVendeur from './pages/vendeur/Dashboard'

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <BrowserRouter>
              <Routes>
                {/* --- Public --- */}
                <Route path="/" element={<div className="p-md">Accueil — à venir</div>} />
                {/* <Route path="/produits/:id" element={<FicheProduit />} /> */}
                {/* <Route path="/panier" element={<Panier />} /> */}
                {/* <Route path="/confirmation/:reference" element={<Confirmation />} /> */}

                {/* --- Backoffice --- */}
                {/* <Route path="/vendeur/connexion" element={<ConnexionVendeur />} /> */}
                {/*
                <Route
                  path="/vendeur/tableau-de-bord"
                  element={
                    <RouteProtegee>
                      <DashboardVendeur />
                    </RouteProtegee>
                  }
                />
                */}
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App