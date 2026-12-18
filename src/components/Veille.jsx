import { useMemo, useState } from 'react'
import SectionHead from './SectionHead.jsx'
import { asset, isExternalUrl, isPreviewable } from '../data.js'

export default function Veille({ veille = [], onPreview }) {
  const themes = useMemo(() => {
    const unique = Array.from(new Set(veille.map((v) => v.theme).filter(Boolean)))
    return unique
  }, [veille])

  const [activeTheme, setActiveTheme] = useState('tous')

  const visible = useMemo(() => {
    if (activeTheme === 'tous') return veille
    return veille.filter((v) => v.theme === activeTheme)
  }, [veille, activeTheme])

  return (
    <section id="veille" className="section section--deep" aria-labelledby="veille-title">
      <div className="container">
        <SectionHead id="veille-title" title="Veille technologique">
          Sujets suivis, synthèses, points clés pour l'oral et sources de référence.
        </SectionHead>

        {themes.length > 1 && (
          <div className="filters" role="tablist" aria-label="Filtrer par thème de veille">
            <button
              type="button"
              role="tab"
              aria-selected={activeTheme === 'tous'}
              className={`filter-pill ${activeTheme === 'tous' ? 'is-active' : ''}`}
              onClick={() => setActiveTheme('tous')}
            >
              <span>Tous</span>
              <span className="filter-pill__count">{veille.length}</span>
            </button>
            {themes.map((theme) => (
              <button
                key={theme}
                type="button"
                role="tab"
                aria-selected={activeTheme === theme}
                className={`filter-pill ${activeTheme === theme ? 'is-active' : ''}`}
                onClick={() => setActiveTheme(theme)}
              >
                <span>{theme}</span>
                <span className="filter-pill__count">
                  {veille.filter((v) => v.theme === theme).length}
                </span>
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <p className="empty-state">Aucun dossier de veille publié pour le moment.</p>
        ) : (
          <div className="relics relics--wide">
            {visible.map((v) => {
              const rawPath = v.path || v.href || ''
              const resolved = asset(rawPath)
              const external = isExternalUrl(rawPath)
              const canPreview = !external && rawPath && isPreviewable(rawPath, v.format)

              return (
                <article key={v.id} className="relic relic--veille">
                  <div className="relic__top">
                    <div className="relic__icon" aria-hidden="true">
                      <i className="bi bi-journal-richtext" />
                    </div>
                    <div className="relic__badges">
                      {v.theme && <span className="badge badge--neutral">{v.theme}</span>}
                      {v.date && <span className="relic__meta">{v.date}</span>}
                    </div>
                  </div>

                  <h3 className="relic__title">{v.titre}</h3>
                  <p className="relic__text">{v.description}</p>

                  {v.pointsCles?.length > 0 && (
                    <ul className="veille__points">
                      {v.pointsCles.map((pt, idx) => (
                        <li key={idx}>{pt}</li>
                      ))}
                    </ul>
                  )}

                  {v.sources?.length > 0 && (
                    <div className="veille__sources">
                      <span className="veille__sources-label">Sources :</span>
                      <div className="veille__sources-list">
                        {v.sources.map((s, idx) => (
                          <a
                            key={idx}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="source-link"
                          >
                            <i className="bi bi-link-45deg" aria-hidden="true" /> {s.label || s.url}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {v.format && (
                    <ul className="relic__tags">
                      <li>{v.format}</li>
                    </ul>
                  )}

                  {resolved && (
                    <div className="relic__actions">
                      {canPreview && onPreview && (
                        <button
                          type="button"
                          className="btn btn--gold btn--sm"
                          onClick={() => onPreview({ titre: v.titre, path: rawPath, format: v.format })}
                        >
                          <i className="bi bi-eye" aria-hidden="true" /> Consulter en direct
                        </button>
                      )}
                      {external ? (
                        <a className="btn btn--ghost btn--sm" href={resolved} target="_blank" rel="noopener noreferrer">
                          <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Ouvrir la ressource
                        </a>
                      ) : (
                        <a className="btn btn--ghost btn--sm" href={resolved} download>
                          <i className="bi bi-download" aria-hidden="true" /> Télécharger{v.format ? ` (${v.format})` : ''}
                        </a>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
