import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export interface ArticlePanier {
  varianteId: number
  produitId: number
  libelle: string
  prix: number
  quantite: number
  stockDisponible: number
  image?: string
}

interface CartContextValue {
  articles: ArticlePanier[]
  ajouter: (article: Omit<ArticlePanier, 'quantite'>, quantite: number) => void
  modifierQuantite: (varianteId: number, quantite: number) => void
  retirer: (varianteId: number) => void
  vider: () => void
  total: number
  nombreArticles: number
}

const CartContext = createContext<CartContextValue | null>(null)
const CLE_STOCKAGE = 'fasomarket_panier'

function chargerPanier(): ArticlePanier[] {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE)
    return brut ? JSON.parse(brut) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<ArticlePanier[]>(chargerPanier)

  useEffect(() => {
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(articles))
  }, [articles])

  const ajouter: CartContextValue['ajouter'] = (article, quantite) => {
    setArticles((prev) => {
      const existant = prev.find((a) => a.varianteId === article.varianteId)
      if (existant) {
        const nouvelleQuantite = Math.min(
          existant.quantite + quantite,
          existant.stockDisponible,
        )
        return prev.map((a) =>
          a.varianteId === article.varianteId ? { ...a, quantite: nouvelleQuantite } : a,
        )
      }
      return [...prev, { ...article, quantite: Math.min(quantite, article.stockDisponible) }]
    })
  }

  const modifierQuantite = (varianteId: number, quantite: number) => {
    setArticles((prev) =>
      quantite <= 0
        ? prev.filter((a) => a.varianteId !== varianteId)
        : prev.map((a) => (a.varianteId === varianteId ? { ...a, quantite } : a)),
    )
  }

  const retirer = (varianteId: number) => {
    setArticles((prev) => prev.filter((a) => a.varianteId !== varianteId))
  }

  const vider = () => setArticles([])

  const total = articles.reduce((somme, a) => somme + a.prix * a.quantite, 0)
  const nombreArticles = articles.reduce((somme, a) => somme + a.quantite, 0)

  return (
    <CartContext.Provider
      value={{ articles, ajouter, modifierQuantite, retirer, vider, total, nombreArticles }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart doit être utilisé à l'intérieur de <CartProvider>")
  }
  return ctx
}