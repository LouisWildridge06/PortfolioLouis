import SectionHead from './SectionHead.jsx'

export default function FutureGoals({ futur }) {
  const items = futur?.items ?? []

  return (
    <section id="futur" className="section section--deep" aria-labelledby="futur-title">
      <div className="container">
        <SectionHead id="futur-title" title="Projets futurs &amp; Objectifs">
          {futur?.description || "Les domaines que je vise après mon BTS SIO SLAM : développement de jeux vidéo, DevOps et ingénierie logicielle."}
        </SectionHead>

        <div className="relics">
          {items.map((item) => (
            <article key={item.id} className="relic">
              <div className="relic__top">
                <div className="relic__icon" aria-hidden="true">
                  <i className={`bi ${item.icon || 'bi-compass'}`} />
                </div>
                {item.horizon && <span className="badge badge--neutral">{item.horizon}</span>}
              </div>

              <h3 className="relic__title">{item.titre}</h3>
              <p className="relic__text">{item.description}</p>

              {item.tags?.length > 0 && (
                <ul className="relic__tags">
                  {item.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
