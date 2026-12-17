import { lazy, Suspense, useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Skills from './components/Skills.jsx'
import Projects from './components/Projects.jsx'
import FutureGoals from './components/FutureGoals.jsx'
import Veille from './components/Veille.jsx'
import Autres from './components/Autres.jsx'
import Synthese from './components/Synthese.jsx'
import CV from './components/CV.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import PreviewModal from './components/PreviewModal.jsx'
import { defaultPortfolio } from './data.js'
import { useScrollProgress } from './hooks.js'

const StudioModal = import.meta.env.DEV
  ? lazy(() => import('./components/StudioModal.jsx'))
  : null

export default function App() {
  useScrollProgress()

  const [portfolio, setPortfolio] = useState(defaultPortfolio)
  const [previewItem, setPreviewItem] = useState(null)
  const [studioReady, setStudioReady] = useState(false)
  const [studioOpen, setStudioOpen] = useState(false)
  const [localFiles, setLocalFiles] = useState([])

  useEffect(() => {
    if (!import.meta.env.DEV) return undefined
    let cancelled = false
    fetch('/__studio/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.ok) {
          setStudioReady(true)
          setLocalFiles(data.files || [])
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <>
      {/* Le cercle de la nuit : il se resserre à mesure qu'on descend dans la page */}
      <div className="night-circle" aria-hidden="true" />
      <a className="skip-link" href="#competences">Aller au contenu</a>
      <Navbar studioReady={studioReady} onOpenStudio={() => setStudioOpen(true)} />
      <main>
        <Hero hero={portfolio.hero} fiche={portfolio.fiche} />
        <Skills competences={portfolio.competences} />
        <Projects projets={portfolio.projets} onPreview={setPreviewItem} />
        <FutureGoals futur={portfolio.futur} />
        <Veille veille={portfolio.veille} onPreview={setPreviewItem} />
        <Autres autres={portfolio.autres} onPreview={setPreviewItem} />
        <Synthese synthese={portfolio.synthese} onPreview={setPreviewItem} />
        <CV cv={portfolio.cv} onPreview={setPreviewItem} />
        <Contact config={portfolio.config} />
      </main>
      <Footer />

      <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />

      {import.meta.env.DEV && StudioModal && studioReady && studioOpen && (
        <Suspense fallback={null}>
          <StudioModal
            portfolio={portfolio}
            localFiles={localFiles}
            onFilesChange={setLocalFiles}
            onSavePortfolio={setPortfolio}
            onClose={() => setStudioOpen(false)}
          />
        </Suspense>
      )}
    </>
  )
}
