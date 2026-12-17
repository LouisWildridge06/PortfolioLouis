import { useMemo, useState } from 'react'
import SectionHead from './SectionHead.jsx'
import DocCard from './DocCard.jsx'

export default function Autres({ autres = [], onPreview }) {
  const categories = useMemo(
    () => Array.from(new Set(autres.map((a) => a.categorie).filter(Boolean))),
    [autres]
  )
  const [activeCat, setActiveCat] = useState('tous')

  const visible = useMemo(() => {
    if (activeCat === 'tous') return autres
    return autres.filter((a) => a.categorie === activeCat)
  }, [autres, activeCat])

  return (
    <section id="autres" className="section section--deep" aria-labelledby="autres-title">
      <div className="container">
        <SectionHead id="autres-title" title="Autres &amp; Ressources">
          Certifications, supports d'oral, comptes-rendus et liens complémentaires pour les entreprises et le jury.
        </SectionHead>

        {categories.length > 1 && (
          <div className="filters" role="tablist" aria-label="Filtrer les ressources">
            <button
              type="button"
              role="tab"
              aria-selected={activeCat === 'tous'}
              className={`filter-pill ${activeCat === 'tous' ? 'is-active' : ''}`}
              onClick={() => setActiveCat('tous')}
            >
              <span>Tout</span>
              <span className="filter-pill__count">{autres.length}</span>
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCat === cat}
                className={`filter-pill ${activeCat === cat ? 'is-active' : ''}`}
                onClick={() => setActiveCat(cat)}
              >
                <span>{cat}</span>
                <span className="filter-pill__count">
                  {autres.filter((a) => a.categorie === cat).length}
                </span>
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="empty-card">
            <i className="bi bi-folder-plus" aria-hidden="true" />
            <p>
              Espace libre pour tes certifications, présentations d'oral, profils techniques ou documents annexes.
              Ajoute-les depuis l'<strong>Atelier</strong> en local pour les publier ici.
            </p>
          </div>
        ) : (
          <div className="relics">
            {visible.map((item) => (
              <DocCard
                key={item.id}
                {...item}
                icon={item.icon || 'bi-bookmark-star'}
                onPreview={onPreview}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
