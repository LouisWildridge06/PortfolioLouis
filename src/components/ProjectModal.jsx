import { useEffect, useRef, useState } from 'react'
import { asset, isPreviewable } from '../data.js'

/**
 * Modale détaillée d'un projet (galerie d'images, contexte/oral, liens GitHub/Démo, document).
 */
export default function ProjectModal({ projet, onClose, onPreviewDocument }) {
  const dialogRef = useRef(null)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
    const dialog = dialogRef.current
    if (!dialog) return
    if (projet && !dialog.open) {
      dialog.showModal()
    } else if (!projet && dialog.open) {
      dialog.close()
    }
  }, [projet])

  const onBackdrop = (e) => {
    if (e.target === dialogRef.current) onClose()
  }

  const images = projet?.images ?? []
  const current = images[index]
  const currentSrc = current ? asset(current.path || current.src) : ''
  const doc = projet?.document
  const docSrc = doc?.path ? asset(doc.path) : ''
  const canPreviewDoc = doc?.path && isPreviewable(doc.path, doc.format)

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--wide"
      aria-labelledby="project-modal-title"
      onClick={onBackdrop}
      onClose={onClose}
    >
      {projet && (
        <div className="modal__box">
          <div className="modal__bar">
            <div className="modal__head-meta">
              <span className={`badge ${projet.categorie === 'perso' ? 'badge--perso' : 'badge--formation'}`}>
                {projet.categorie === 'perso' ? 'Projet perso' : 'BTS SIO / Stage'}
              </span>
              {projet.periode && <span className="modal__sub">{projet.periode}</span>}
              <h3 id="project-modal-title">{projet.titre}</h3>
            </div>
            <button type="button" className="modal__close" onClick={onClose}>
              <span className="sr-only">Fermer</span>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>

          <div className="modal__body modal__body--project">
            {images.length > 0 && current ? (
              <div className="project-gallery">
                <img src={currentSrc} alt={current.alt || projet.titre} />
                {images.length > 1 && (
                  <div className="modal__pager project-gallery__pager">
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      disabled={index === 0}
                      onClick={() => setIndex((i) => i - 1)}
                    >
                      Précédente
                    </button>
                    <span>{index + 1} / {images.length}</span>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      disabled={index === images.length - 1}
                      onClick={() => setIndex((i) => i + 1)}
                    >
                      Suivante
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-card">
                <i className="bi bi-images" aria-hidden="true" />
                <p>
                  Aucune capture d'écran ni preuve ajoutée pour le moment. Tu pourras les téléverser depuis l'<strong>Atelier</strong> en local (<code>npm run dev</code>).
                </p>
              </div>
            )}

            <div className="project-detail">
              <p className="project-detail__summary">{projet.description}</p>
              {projet.details && (
                <div className="project-detail__box">
                  <h4>Présentation &amp; points techniques</h4>
                  <p>{projet.details}</p>
                </div>
              )}
              {projet.tags?.length > 0 && (
                <ul className="relic__tags">
                  {projet.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="modal__foot">
            <div className="modal__actions">
              {projet.demoUrl && (
                <a className="btn btn--gold btn--sm" href={projet.demoUrl} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Voir le site / démo
                </a>
              )}
              {projet.githubUrl && (
                <a className="btn btn--ghost btn--sm" href={projet.githubUrl} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-github" aria-hidden="true" /> Code GitHub
                </a>
              )}
              {docSrc && canPreviewDoc && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    onClose()
                    onPreviewDocument({
                      titre: `${projet.titre} — ${doc.label || 'Dossier'}`,
                      path: doc.path,
                      format: doc.format,
                    })
                  }}
                >
                  <i className="bi bi-eye" aria-hidden="true" /> Aperçu ({doc.format || 'PDF'})
                </button>
              )}
              {docSrc && (
                <a className="btn btn--ghost btn--sm" href={docSrc} download>
                  <i className="bi bi-download" aria-hidden="true" /> {doc.label || 'Télécharger le dossier'}
                </a>
              )}
              {currentSrc && (
                <a className="btn btn--ghost btn--sm" href={currentSrc} download>
                  <i className="bi bi-image" aria-hidden="true" /> Télécharger l'image
                </a>
              )}
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onClose}>
              Fermer
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
