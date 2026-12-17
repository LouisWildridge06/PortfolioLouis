import { useState } from 'react'
import SectionHead from './SectionHead.jsx'

export default function Contact({ config }) {
  const [status, setStatus] = useState({ kind: 'idle', text: '' })
  const configured = config?.formspreeUrl && !config.formspreeUrl.includes('VOTRE_ID')

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget

    if (!configured) {
      setStatus({
        kind: 'error',
        text: "Le formulaire n'est pas encore configuré. Écris-moi directement par e-mail.",
      })
      return
    }

    setStatus({ kind: 'pending', text: 'Envoi en cours…' })
    try {
      const res = await fetch(config.formspreeUrl, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      })
      if (!res.ok) throw new Error('Réponse en erreur')
      form.reset()
      setStatus({ kind: 'ok', text: 'Message envoyé, merci !' })
    } catch {
      setStatus({
        kind: 'error',
        text: "Le message n'est pas parti. Réessaie ou écris-moi directement par e-mail.",
      })
    }
  }

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container container--narrow">
        <SectionHead id="contact-title" title="Me contacter">
          Ton message arrive directement dans ma boîte mail.
        </SectionHead>

        <form className="form" onSubmit={onSubmit} noValidate={false}>
          <div className="form__row">
            <label className="field">
              <span>Nom</span>
              <input type="text" name="name" autoComplete="name" required />
            </label>
            <label className="field">
              <span>E-mail</span>
              <input type="email" name="email" autoComplete="email" required />
            </label>
          </div>
          <label className="field">
            <span>Sujet</span>
            <input type="text" name="subject" />
          </label>
          <label className="field">
            <span>Message</span>
            <textarea name="message" rows="6" required />
          </label>

          <div className="form__actions">
            <button type="submit" className="btn btn--gold" disabled={status.kind === 'pending'}>
              Envoyer le message
            </button>
            {config?.email && (
              <a className="form__mail" href={`mailto:${config.email}`}>
                <i className="bi bi-envelope" aria-hidden="true" /> Ou écris-moi directement
              </a>
            )}
          </div>

          <p className={`form__status form__status--${status.kind}`} role="status" aria-live="polite">
            {status.text}
          </p>
        </form>

        <div className="socials">
          {config?.linkedin && (
            <a href={config.linkedin} target="_blank" rel="noopener noreferrer" className="social">
              <i className="bi bi-linkedin" aria-hidden="true" />
              <span className="sr-only">LinkedIn</span>
            </a>
          )}
          {config?.github && (
            <a href={config.github} target="_blank" rel="noopener noreferrer" className="social">
              <i className="bi bi-github" aria-hidden="true" />
              <span className="sr-only">GitHub</span>
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
