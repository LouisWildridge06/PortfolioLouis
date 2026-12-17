import { asset, isExternalUrl, isPreviewable } from '../data.js'

export default function DocCard({
  titre,
  description,
  path,
  href,
  format,
  categorie,
  tags = [],
  icon = 'bi-file-earmark-text',
  cta = 'Télécharger',
  onPreview,
}) {
  const rawPath = path || href || ''
  const resolved = asset(rawPath)
  const external = isExternalUrl(rawPath)
  const previewable = !external && rawPath && isPreviewable(rawPath, format)

  return (
    <article className="relic">
      <div className="relic__top">
        <div className="relic__icon" aria-hidden="true">
          <i className={`bi ${icon}`} />
        </div>
        {categorie && <span className="badge badge--neutral">{categorie}</span>}
      </div>

      <h3 className="relic__title">{titre}</h3>
      <p className="relic__text">{description}</p>

      {(tags.length > 0 || format) && (
        <ul className="relic__tags">
          {format && <li>{format}</li>}
          {tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      )}

      {resolved && (
        <div className="relic__actions">
          {previewable && onPreview && (
            <button
              type="button"
              className="btn btn--gold btn--sm"
              onClick={() => onPreview({ titre, path: rawPath, format })}
            >
              <i className="bi bi-eye" aria-hidden="true" /> Aperçu
            </button>
          )}
          {external ? (
            <a className="btn btn--ghost btn--sm" href={resolved} target="_blank" rel="noopener noreferrer">
              <i className="bi bi-box-arrow-up-right" aria-hidden="true" /> {cta === 'Télécharger' ? 'Ouvrir le lien' : cta}
            </a>
          ) : (
            <a className="btn btn--ghost btn--sm" href={resolved} download>
              <i className="bi bi-download" aria-hidden="true" /> {cta}
            </a>
          )}
        </div>
      )}
    </article>
  )
}
