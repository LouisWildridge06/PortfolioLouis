export default function SectionHead({ id, title, children }) {
  return (
    <header className="head">
      <h2 id={id} className="head__title">{title}</h2>
      <div className="head__rule" aria-hidden="true"><i /></div>
      {children && <p className="head__text">{children}</p>}
    </header>
  )
}
