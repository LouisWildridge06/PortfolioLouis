import SectionHead from './SectionHead.jsx'
import { documents } from '../data.js'

export default function Documents() {
  return (
    <section className="section" aria-labelledby="documents-title">
      <div className="container split split--reverse">
        <div className="split__head">
          <SectionHead id="documents-title" title="Documents">
            Veille technologique, tableau de synthèse et CV, à télécharger.
          </SectionHead>
        </div>

        <div className="docs">
          {documents.map((d) => (
            <article key={d.id} id={d.id} className="doc">
              <div className="doc__icon" aria-hidden="true"><i className={`bi ${d.icon}`} /></div>
              <div className="doc__main">
                <p className="doc__cat">{d.categorie}</p>
                <h3 className="doc__title">{d.titre}</h3>
                <p className="doc__text">{d.description}</p>
              </div>
              <div className="doc__side">
                <span className="doc__format">{d.format}</span>
                <a className="btn btn--ghost btn--sm" href={d.href} download>
                  <i className="bi bi-download" aria-hidden="true" /> {d.cta}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
