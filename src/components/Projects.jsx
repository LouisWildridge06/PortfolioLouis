import { useMemo, useState } from 'react'
import SectionHead from './SectionHead.jsx'
import ProjectModal from './ProjectModal.jsx'
import { asset, isPreviewable } from '../data.js'

const FILTERS = [
  { id: 'tous', label: 'Tous' },
  { id: 'perso', label: 'Projets perso' },
  { id: 'formation', label: 'BTS SIO / Stage' },
]

export default function Projects({ projets = [], onPreview }) {
  const [filter, setFilter] = useState('tous')
  const [selected, setSelected] = useState(null)

  const counts = useMemo(() => ({
    tous: projets.length,
    perso: projets.filter((p) => p.categorie === 'perso').length,
    formation: projets.filter((p) => p.categorie !== 'perso').length,
  }), [projets])

  const visible = useMemo(() => {
    if (filter === 'tous') return projets
    if (filter === 'perso') return projets.filter((p) => p.categorie === 'perso')
    return projets.filter((p) => p.categorie !== 'perso')
  }, [projets, filter])

  return (
    <section id="projets" className="section section--deep" aria-labelledby="projets-title">
      <div className="container">
        <SectionHead id="projets-title" title="Projets">
          Réalisations de ma formation BTS SIO et projets personnels, consultables avec aperçu et liens directs.
        </SectionHead>

        <div className="filters" role="tablist" aria-label="Filtrer les projets">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              className={`filter-pill ${filter === f.id ? 'is-active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              <span>{f.label}</span>
              <span className="filter-pill__count">{counts[f.id]}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <p className="empty-state">Aucun projet dans cette catégorie pour le moment.</p>
        ) : (
          <div className="relics">
            {visible.map((p) => {
              const isPerso = p.categorie === 'perso'
              const hasDetails = Boolean(p.details || p.images?.length || p.document || p.demoUrl || p.githubUrl)
              const docPath = p.document?.path ? asset(p.document.path) : ''
              const canPreviewDoc = p.document?.path && isPreviewable(p.document.path, p.document.format)

              return (
                <article key={p.id} className="relic">
                  <div className="relic__top">
                    <div className="relic__icon" aria-hidden="true">
                      <i className={`bi ${p.icon || 'bi-code-slash'}`} />
                    </div>
                    <div className="relic__badges">
                      <span className={`badge ${isPerso ? 'badge--perso' : 'badge--formation'}`}>
                        {isPerso ? 'Projet perso' : 'BTS SIO / Stage'}
                      </span>
                      {p.periode && <span className="relic__meta">{p.periode}</span>}
                    </div>
                  </div>

                  <h3 className="relic__title">{p.titre}</h3>
                  <p className="relic__text">{p.description}</p>

                  {p.tags?.length > 0 && (
                    <ul className="relic__tags">
                      {p.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}

                  <div className="relic__actions">
                    {hasDetails && (
                      <button type="button" className="btn btn--gold btn--sm" onClick={() => setSelected(p)}>
                        <i className="bi bi-eye" aria-hidden="true" /> Détails &amp; aperçu
                      </button>
                    )}
                    {p.demoUrl && (
                      <a className="btn btn--ghost btn--sm" href={p.demoUrl} target="_blank" rel="noopener noreferrer">
                        <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Démo
                      </a>
                    )}
                    {p.githubUrl && (
                      <a className="btn btn--ghost btn--sm" href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                        <i className="bi bi-github" aria-hidden="true" /> Code
                      </a>
                    )}
                    {docPath && !p.images?.length && !p.details && (
                      canPreviewDoc ? (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => onPreview({ titre: p.titre, path: p.document.path, format: p.document.format })}
                        >
                          <i className="bi bi-file-earmark-pdf" aria-hidden="true" /> Lire
                        </button>
                      ) : (
                        <a className="btn btn--ghost btn--sm" href={docPath} download>
                          <i className="bi bi-download" aria-hidden="true" /> {p.document?.label || 'Télécharger'}
                        </a>
                      )
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      <ProjectModal
        projet={selected}
        onClose={() => setSelected(null)}
        onPreviewDocument={onPreview}
      />
    </section>
  )
}
