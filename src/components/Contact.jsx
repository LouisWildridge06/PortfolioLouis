import { useState } from 'react'
import SectionHead from './SectionHead.jsx'

export default function Contact({ config }) {
  const [status, setStatus] = useState({ kind: 'idle', text: '' })
  const formspreeReady = Boolean(config?.formspreeUrl && !config.formspreeUrl.includes('VOTRE_ID'))
  const emailReady = Boolean(config?.email && !config.email.includes('exemple.com'))

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    if (formspreeReady) {
      setStatus({ kind: 'pending', text: 'Envoi en cours…' })
      try {
        const res = await fetch(config.formspreeUrl, {
          method: 'POST',
          body: data,
          headers: { Accept: 'application/json' },
        })
        if (!res.ok) throw new Error('Réponse en erreur')
        form.reset()
        setStatus({ kind: 'ok', text: 'Message envoyé, merci !' })
      } catch {
        setStatus({
          kind: 'error',
          text: "Le message n'est pas parti via le serveur. Réessaie ou écris-moi directement par e-mail.",
        })
      }
      return
    }

    if (emailReady) {
      const name = String(data.get('name') || '').trim()
      const senderEmail = String(data.get('email') || '').trim()
      const subject = String(data.get('subject') || 'Contact depuis le portfolio').trim()
      const message = String(data.get('message') || '').trim()

      const body = `Nom : ${name}\nE-mail : ${senderEmail}\n\n${message}`
      const mailtoUrl = `mailto:${encodeURIComponent(config.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      window.location.href = mailtoUrl
      setStatus({
        kind: 'ok',
        text: "Ton application de messagerie s'est ouverte avec le message pré-rempli.",
      })
      return
    }

    setStatus({
      kind: 'error',
      text: "L'adresse e-mail de réception n'est pas encore renseignée (configure-la dans Atelier → Profil & Contact).",
    })
  }

  return (
    <section id="contact" className="section section--deep" aria-labelledby="contact-title">
      <div className="container container--narrow">
        <SectionHead id="contact-title" title="Me contacter">
          {formspreeReady
            ? 'Ton message arrive directement dans ma boîte mail.'
            : 'Envoie-moi un message pour un stage, une alternance ou un entretien.'}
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
            {emailReady && (
              <a className="form__mail" href={`mailto:${config.email}`}>
                <i className="bi bi-envelope" aria-hidden="true" /> Ou écris-moi directement ({config.email})
              </a>
            )}
          </div>

          <p className={`form__status form__status--${status.kind}`} role="status" aria-live="polite">
            {status.text}
          </p>
        </form>

        {(config?.linkedin || config?.github) && (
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
        )}
      </div>
    </section>
  )
}
