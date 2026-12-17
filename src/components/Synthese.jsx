import SectionHead from './SectionHead.jsx'
import DocCard from './DocCard.jsx'

export default function Synthese({ synthese, onPreview }) {
  return (
    <section id="synthese" className="section section--deep" aria-labelledby="synthese-title">
      <div className="container">
        <SectionHead id="synthese-title" title="Tableau de synthèse">
          {synthese.description}
        </SectionHead>
        <div className="relics">
          <DocCard {...synthese} icon="bi-table" onPreview={onPreview} />
        </div>
      </div>
    </section>
  )
}
