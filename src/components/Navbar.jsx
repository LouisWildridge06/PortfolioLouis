import { useState } from 'react'
import { sections } from '../data.js'
import { useActiveSection } from '../hooks.js'

const ids = sections.map((s) => s.id)

export default function Navbar({ studioReady = false, onOpenStudio }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(ids)

  return (
    <header className="nav">
      <div className="nav__inner">
        <a className="nav__brand" href="#accueil" onClick={() => setOpen(false)}>
          <span className="nav__sigil" aria-hidden="true" />
          Louis Wildridge
        </a>

        <div className="nav__right">
          {studioReady && (
            <button
              type="button"
              className="btn btn--gold btn--sm nav__studio"
              onClick={() => {
                setOpen(false)
                onOpenStudio?.()
              }}
              title="Ajouter ou modifier tes projets, ta veille et tes documents (mode local)"
            >
              <i className="bi bi-sliders2" aria-hidden="true" /> Atelier
            </button>
          )}

          <button
            type="button"
            className="nav__toggle"
            aria-expanded={open}
            aria-controls="nav-links"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? 'Fermer le menu' : 'Ouvrir le menu'}</span>
            <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
          </button>
        </div>

        <nav id="nav-links" className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Navigation principale">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={active === s.id ? 'is-active' : ''}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
