import SectionHead from './SectionHead.jsx'
import DocCard from './DocCard.jsx'

export default function CV({ cv, onPreview }) {
  return (
    <section id="cv" className="section section--deep" aria-labelledby="cv-title">
      <div className="container">
        <SectionHead id="cv-title" title="Curriculum vitæ">
          Consulte mon CV en direct ou télécharge-le pour le lire hors ligne.
        </SectionHead>
        <div className="relics">
          <DocCard {...cv} icon="bi-person-vcard" cta="Télécharger le CV" onPreview={onPreview} />
        </div>
      </div>
    </section>
  )
}
