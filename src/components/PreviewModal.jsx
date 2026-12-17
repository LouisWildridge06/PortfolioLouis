import { useEffect, useRef, useState } from 'react'
import { asset, isImageFile, isPdfFile } from '../data.js'

/**
 * Visionneuse modale unifiée pour consulter images et PDF directement à l'écran
 * pendant un oral ou une visite recruteur, sans téléchargement obligatoire.
 */
export default function PreviewModal({ item, onClose }) {
  const dialogRef = useRef(null)
  const [index, setIndex] = useState(0)
  const [fileStatus, setFileStatus] = useState('ok') // 'ok' | 'missing'

  const images = item?.images ?? []
  const currentImg = images[index]
  const docPath = item?.path ? asset(item.path) : ''
  const isGallery = images.length > 0
  const isImage = isGallery || isImageFile(item?.path, item?.format)
  const isPdf = !isGallery && isPdfFile(item?.path, item?.format)
  const activeSrc = currentImg ? asset(currentImg.path || currentImg.src) : docPath

  useEffect(() => {
    setIndex(0)
    setFileStatus('ok')
    const dialog = dialogRef.current
    if (!dialog) return
    if (item && !dialog.open) {
      dialog.showModal()
    } else if (!item && dialog.open) {
      dialog.close()
    }
  }, [item])

  useEffect(() => {
    if (!item || !isPdf || !activeSrc) return undefined
    let cancelled = false
    fetch(activeSrc, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return
        const ct = (res.headers.get('content-type') || '').toLowerCase()
        if (!res.ok || ct.includes('text/html')) {
          setFileStatus('missing')
        } else {
          setFileStatus('ok')
        }
      })
      .catch(() => {
        if (!cancelled) setFileStatus('missing')
      })
    return () => {
      cancelled = true
    }
  }, [item, isPdf, activeSrc])

  const onBackdrop = (e) => {
    if (e.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal modal--wide"
      aria-labelledby="preview-modal-title"
      onClick={onBackdrop}
      onClose={onClose}
    >
      {item && (
        <div className="modal__box">
          <div className="modal__bar">
            <div>
              <h3 id="preview-modal-title">{item.titre}</h3>
              {item.subtitle && <p className="modal__sub">{item.subtitle}</p>}
            </div>
            <button type="button" className="modal__close" onClick={onClose}>
              <span className="sr-only">Fermer</span>
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>

          <div className="modal__body modal__body--viewer">
            {isGallery && currentImg && (
              <img src={activeSrc} alt={currentImg.alt || item.titre} />
            )}
            {!isGallery && isImage && activeSrc && (
              <img src={activeSrc} alt={item.titre} />
            )}
            {isPdf && activeSrc && fileStatus === 'ok' && (
              <iframe
                className="modal__pdf"
                src={activeSrc}
                title={`Aperçu PDF — ${item.titre}`}
              />
            )}
            {isPdf && fileStatus === 'missing' && (
              <div className="modal__fallback">
                <i className="bi bi-file-earmark-x" aria-hidden="true" />
                <p>Le fichier PDF n'est pas encore présent à l'emplacement prévu ({item.path}).</p>
                <p className="modal__hint">
                  Ajoute-le via l'Atelier en local (<code>npm run dev</code>) ou copie-le dans <code>public/{item.path}</code>, puis pousse sur GitHub.
                </p>
              </div>
            )}
            {!isImage && !isPdf && (
              <div className="modal__fallback">
                <i className="bi bi-file-earmark-arrow-down" aria-hidden="true" />
                <p>Ce format ({item.format || 'fichier'}) ne s'affiche pas directement dans le navigateur.</p>
                <p className="modal__hint">Utilise le bouton ci-dessous pour le télécharger ou l'ouvrir.</p>
              </div>
            )}
          </div>

          <div className="modal__foot">
            {images.length > 1 ? (
              <div className="modal__pager">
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
            ) : (
              <span className="modal__hint">
                {item.format ? `Format : ${item.format}` : ''}
              </span>
            )}

            <div className="modal__actions">
              {activeSrc && (
                <a className="btn btn--ghost btn--sm" href={activeSrc} target="_blank" rel="noopener noreferrer">
                  <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> Nouvel onglet
                </a>
              )}
              {activeSrc && (
                <a className="btn btn--gold btn--sm" href={activeSrc} download>
                  <i className="bi bi-download" aria-hidden="true" /> Télécharger
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}
