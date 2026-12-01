import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="page">
      <div className="page__head">
        <p className="tag">
          <i /> 404
        </p>
        <h1 className="display">
          Essa noite
          <br />
          <span className="pink">não existe.</span>
        </h1>
        <Link className="btn btn--solid" href="/agenda" style={{ justifySelf: 'start' }}>
          Ver agenda <i>→</i>
        </Link>
      </div>
    </section>
  )
}
