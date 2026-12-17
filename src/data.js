import portfolio from './data/portfolio.json'

// Transforme un chemin relatif (public/documents/...) en URL exploitable,
// tout en laissant intacts les liens externes (https://...).
export const asset = (path) => {
  if (!path) return ''
  if (/^(https?:)?\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path
  }
  const clean = path.replace(/^\.?\//, '')
  return encodeURI(`./${clean}`)
}

export const isExternalUrl = (path) => /^https?:\/\//i.test(path || '')

export const getExtension = (path = '', format = '') => {
  const fromPath = path.split('?')[0].split('#')[0].split('.').pop()
  if (fromPath && fromPath !== path && fromPath.length <= 6) {
    return fromPath.toUpperCase()
  }
  return (format || '').toUpperCase()
}

export const isImageFile = (path = '', format = '') =>
  ['PNG', 'JPG', 'JPEG', 'WEBP', 'GIF', 'SVG'].includes(getExtension(path, format))

export const isPdfFile = (path = '', format = '') =>
  getExtension(path, format) === 'PDF'

export const isPreviewable = (path = '', format = '') =>
  isImageFile(path, format) || isPdfFile(path, format)

export const sections = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'competences', label: 'Compétences' },
  { id: 'projets', label: 'Projets' },
  { id: 'futur', label: 'Projets futurs' },
  { id: 'veille', label: 'Veille' },
  { id: 'autres', label: 'Autres' },
  { id: 'synthese', label: 'Synthèse' },
  { id: 'cv', label: 'CV' },
  { id: 'contact', label: 'Contact' },
]

export const defaultPortfolio = portfolio
export const config = portfolio.config
export const hero = portfolio.hero
export const fiche = portfolio.fiche
export const competences = portfolio.competences
export const projets = portfolio.projets
export const futur = portfolio.futur
export const veille = portfolio.veille
export const autres = portfolio.autres
export const synthese = portfolio.synthese
export const cv = portfolio.cv
