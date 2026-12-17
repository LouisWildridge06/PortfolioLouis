import Embers from './Embers.jsx'

function Ring() {
  // Cercle gradué, façon boussole de la nuit. Purement décoratif.
  const ticks = Array.from({ length: 72 }, (_, i) => i)
  return (
    <svg className="ring" viewBox="-200 -200 400 400" aria-hidden="true">
      <circle r="190" className="ring__line" />
      <circle r="160" className="ring__line ring__line--faint" />
      <g className="ring__spin">
        {ticks.map((i) => {
          const major = i % 6 === 0
          return (
            <line
              key={i}
              x1="0"
              y1={-190}
              x2="0"
              y2={major ? -172 : -181}
              transform={`rotate(${i * 5})`}
              className={major ? 'ring__tick ring__tick--major' : 'ring__tick'}
            />
          )
        })}
      </g>
      <path d="M0 -118 L16 0 L0 118 L-16 0 Z" className="ring__diamond" />
      <path d="M-118 0 L0 -16 L118 0 L0 16 Z" className="ring__diamond ring__diamond--faint" />
    </svg>
  )
}

export default function Hero({ hero, fiche = [] }) {
  return (
    <section id="accueil" className="hero">
      <Embers />
      <div className="container hero__grid">
        <div className="hero__text">
          <p className="hero__kicker">{hero.kicker}</p>
          <h1 className="hero__title">{hero.title}</h1>
          <p className="hero__role">{hero.role}</p>
          <p className="hero__lead">{hero.lead}</p>
          <div className="hero__actions">
            <a href="#projets" className="btn btn--gold">Voir mes projets</a>
            <a href="#veille" className="btn btn--ghost">Veille &amp; documents</a>
            <a href="#contact" className="btn btn--ghost">Me contacter</a>
          </div>
        </div>

        <div className="hero__side">
          <Ring />
          <aside className="sheet" aria-label="Fiche de présentation">
            <h2 className="sheet__title">Fiche</h2>
            <dl className="sheet__list">
              {fiche.map(([k, v], idx) => (
                <div key={`${k}-${idx}`} className="sheet__row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </div>
    </section>
  )
}
