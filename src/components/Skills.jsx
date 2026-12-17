import SectionHead from './SectionHead.jsx'

export default function Skills({ competences = [] }) {
  return (
    <section id="competences" className="section" aria-labelledby="competences-title">
      <div className="container">
        <SectionHead id="competences-title" title="Compétences">
          Les outils que j'utilise en cours, en stage et sur mes projets personnels.
        </SectionHead>

        <div className="skills">
          {competences.map((g) => (
            <div key={g.groupe} className="skills__group">
              <h3 className="skills__name">{g.groupe}</h3>
              <ul className="skills__slots">
                {g.items.map((item) => (
                  <li key={item} className="slot">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
