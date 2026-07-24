// frontend/src/shared/utils/format.ts

export function formatPrix(valeur: string | number | null | undefined): string {
  if (valeur === null || valeur === undefined) return '—'
  const nombre = typeof valeur === 'string' ? parseFloat(valeur) : valeur
  if (Number.isNaN(nombre)) return '—'
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(nombre) + ' FCFA'
}