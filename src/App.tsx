import { useEffect, useState, type MouseEvent } from 'react'
import { PROFILE, type ProjectGlyph } from './profile'
import { track } from './posthog'

const SECTIONS = [
  { num: '01', id: 'facts', label: 'FACTS' },
  { num: '02', id: 'about', label: 'ABOUT' },
  { num: '03', id: 'projects', label: 'PROJECTS' },
  { num: '04', id: 'work', label: 'WORK' },
  { num: '05', id: 'experience', label: 'EXPERIENCE' },
  { num: '06', id: 'contact', label: 'CONTACT' },
] as const

const HOME_PROJECTS_LIMIT = 3
const HOME_WORK_LIMIT = 3
const RECENT_ROLES = 3

function ProjectGlyphSvg({ kind }: { kind: ProjectGlyph }) {
  if (kind === 'tui') {
    return (
      <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
        <path
          fill="currentColor"
          d="M1 2h14v1H1zM1 3h1v9H1zM14 3h1v9h-1zM2 12h13v1H2zM3 5h1v1H3zM4 5h1v1H4zM6 5h1v1H6zM7 5h1v1H7zM3 7h1v1H3zM4 7h1v1H4zM5 7h1v1H5zM3 9h2v1H3zM6 9h1v1H6z"
        />
      </svg>
    )
  }
  if (kind === 'color') {
    return (
      <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
        <path fill="currentColor" d="M3 2h10v1H3zM2 3h1v10H2zM13 3h1v10h-1zM3 13h10v1H3z" />
        <path
          fill="currentColor"
          d="M4 4h3v3H4zM9 4h3v3H9zM4 9h3v3H4zM9 9h3v3H9z"
          opacity=".55"
        />
      </svg>
    )
  }
  if (kind === 'gold') {
    return (
      <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
        <path
          fill="currentColor"
          d="M3 10h1v3H3zM5 8h1v5H5zM7 6h1v7H7zM9 4h1v9H9zM11 2h1v11h-1zM2 13h12v1H2z"
        />
      </svg>
    )
  }
  if (kind === 'globe') {
    return (
      <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
        <path
          fill="currentColor"
          d="M6 2h4v1H6zM4 3h2v1H4zM10 3h2v1h-2zM3 4h1v2H3zM12 4h1v2h-1zM2 6h1v4H2zM13 6h1v4h-1zM3 10h1v2H3zM12 10h1v2h-1zM4 12h2v1H4zM10 12h2v1h-2zM6 13h4v1H6z"
        />
        <path fill="currentColor" d="M3 7h10v1H3zM7 3h2v1H7zM6 4h1v8H6zM9 4h1v8H9zM7 12h2v1H7z" opacity=".55" />
      </svg>
    )
  }
  if (kind === 'portrait') {
    return (
      <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
        <path
          fill="currentColor"
          d="M6 3h4v1H6zM5 4h1v3H5zM10 4h1v3h-1zM6 7h4v1H6zM4 9h8v1H4zM3 10h10v4H3z"
        />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" width="44" height="44" shapeRendering="crispEdges">
      <path
        fill="currentColor"
        d="M7 2h2v1H7zM5 3h6v1H5zM3 4h10v1H3zM2 5h12v1H2zM3 6h2v6H3zM11 6h2v6h-2zM5 7h6v5H5zM7 8h2v1H7zM7 10h2v2H7z"
      />
    </svg>
  )
}

function App() {
  const P = PROFILE
  const [active, setActive] = useState<string>('facts')
  const [showMoreProjects, setShowMoreProjects] = useState(false)
  const [showMoreWork, setShowMoreWork] = useState(false)
  const [showOlderRoles, setShowOlderRoles] = useState(false)

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: 0 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const jumpTo = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY - 24
    window.scrollTo({ top: y, behavior: 'smooth' })
    history.replaceState(null, '', `#${id}`)
    track('nav_click', { section: id })
  }

  const homeProjects = P.personal.slice(0, HOME_PROJECTS_LIMIT)
  const extraProjects = P.personal.slice(HOME_PROJECTS_LIMIT)
  const hasMoreProjects = extraProjects.length > 0

  const homeWork = P.work.slice(0, HOME_WORK_LIMIT)
  const extraWork = P.work.slice(HOME_WORK_LIMIT)
  const hasMoreWork = extraWork.length > 0

  const recentRoles = P.experience.slice(0, RECENT_ROLES)
  const olderRoles = P.experience.slice(RECENT_ROLES)
  const hasOlderRoles = olderRoles.length > 0

  const renderProjects = (items: typeof P.personal) =>
    items.map((pr, i) => {
      const glyphClass = `px-pj-glyph${pr.status === 'archived' ? ' is-archived' : ''}`
      const inner = (
        <>
          <span className={glyphClass} aria-hidden="true">
            <ProjectGlyphSvg kind={pr.glyph} />
          </span>
          <span>
            <span className="px-w-title">{pr.title.toUpperCase()}</span>
            {pr.status === 'archived' && (
              <span className="px-pj-archived">[ ARCHIVED ]</span>
            )}
            <span className="px-w-kind">— {pr.kind}</span>
            <div className="px-w-blurb">{pr.desc}</div>
            <div className="px-w-tags">
              [ {pr.tags.map((t) => t.toUpperCase()).join(' · ')} ]
              {pr.year ? ` · ${pr.year}` : ''}
            </div>
          </span>
          {pr.status === 'live' ? (
            <span className="px-w-arrow">↗</span>
          ) : (
            <span className="px-w-arrow" style={{ visibility: 'hidden' }}>
              ↗
            </span>
          )}
        </>
      )

      return pr.status === 'live' && pr.url ? (
        <a
          key={i}
          href={pr.url}
          target="_blank"
          rel="noopener noreferrer"
          className="px-work px-pj"
          onClick={() => track('project_click', { name: pr.title, url: pr.url })}
        >
          {inner}
        </a>
      ) : (
        <div key={i} className="px-work px-pj is-archived">
          {inner}
        </div>
      )
    })

  const renderWork = (items: typeof P.work) =>
    items.map((w, i) => (
      <a
        key={i}
        href={w.url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className="px-work"
        onClick={() => track('work_click', { title: w.title, url: w.url })}
      >
        <span className="px-w-y">{w.year}</span>
        <span>
          <span className="px-w-title">{w.title.toUpperCase()}</span>
          <span className="px-w-kind">— {w.kind}</span>
          <div className="px-w-blurb">{w.desc}</div>
          <div className="px-w-tags">
            [ {w.tags.map((t) => t.toUpperCase()).join(' · ')} ]
          </div>
        </span>
        <span className="px-w-arrow">↗</span>
      </a>
    ))

  return (
    <div className="px-root">
      <nav className="px-nav" aria-label="Sections">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={jumpTo(s.id)}
            className={active === s.id ? 'is-active' : ''}
          >
            <span className="dot" aria-hidden="true"></span>
            <span className="num">{s.num}</span>
            <span className="label">{s.label}</span>
          </a>
        ))}
      </nav>

      <main className="px-shell">
        <header>
          <div className="px-meta">FULLSTACK ENGINEER · 10+ YR · GMT+7</div>
          <h1 className="px-name">
            ILHAM
            <br />
            <span className="accent">FAROBI</span>
          </h1>
          <p className="px-lede">
            Fullstack engineer in Indonesia. Ten-plus years on the web — frontend by trade,
            fullstack by reach. Currently leading frontend at KangarooHealth, remote.
          </p>
        </header>

        <section id="facts" className="px-section">
          <h2 className="px-section-h" data-num="01">
            <span>FACTS</span>
          </h2>
          <dl className="px-dl">
            <div className="px-row">
              <dt>ROLE</dt>
              <dd>Fullstack engineer · 10+ yr</dd>
            </div>
            <div className="px-row">
              <dt>BASED</dt>
              <dd>Indonesia · Remote · GMT+7</dd>
            </div>
            <div className="px-row">
              <dt>EMAIL</dt>
              <dd>
                <a
                  className="px-link"
                  href={`mailto:${P.contact.email}`}
                  onClick={() => track('email_click', { location: 'facts' })}
                >
                  {P.contact.email}
                </a>
              </dd>
            </div>
            <div className="px-row">
              <dt>LINKEDIN</dt>
              <dd>
                <a
                  className="px-link"
                  href={P.contact.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track('social_click', { platform: 'linkedin', location: 'facts' })}
                >
                  {P.contact.linkedin}
                </a>
              </dd>
            </div>
          </dl>
        </section>

        <section id="about" className="px-section">
          <h2 className="px-section-h" data-num="02">
            <span>ABOUT</span>
          </h2>
          {P.bio.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </section>

        <section id="projects" className="px-section">
          <h2 className="px-section-h" data-num="03">
            <span>PROJECTS</span>
          </h2>
          <p className="px-section-lede">
            Things I've built on my own time. A few highlights — the rest are one click away.
          </p>

          {renderProjects(homeProjects)}

          {hasMoreProjects && (
            <>
              <div
                className={'px-collapsed' + (showMoreProjects ? ' is-open' : '')}
                aria-hidden={!showMoreProjects}
              >
                {renderProjects(extraProjects)}
              </div>
              <button
                type="button"
                className="px-seeall"
                onClick={() => {
                  setShowMoreProjects((v) => {
                    track('see_more_toggle', { section: 'projects', expanded: !v })
                    return !v
                  })
                }}
                aria-expanded={showMoreProjects}
              >
                <span>{showMoreProjects ? 'HIDE EXTRA PROJECTS' : 'SEE ALL PROJECTS'}</span>
                <span className="px-seeall-count">{P.personal.length} TOTAL</span>
                <span className="px-seeall-arrow">{showMoreProjects ? '↑' : '→'}</span>
              </button>
            </>
          )}
        </section>

        <section id="work" className="px-section">
          <h2 className="px-section-h" data-num="04">
            <span>SELECTED WORK</span>
          </h2>
          <p className="px-section-lede">
            A few recent things. Older client work — including freelance — sits behind the button.
          </p>

          {renderWork(homeWork)}

          {hasMoreWork && (
            <>
              <div
                className={'px-collapsed' + (showMoreWork ? ' is-open' : '')}
                aria-hidden={!showMoreWork}
              >
                {renderWork(extraWork)}
              </div>
              <button
                type="button"
                className="px-seeall"
                onClick={() => {
                  setShowMoreWork((v) => {
                    track('see_more_toggle', { section: 'work', expanded: !v })
                    return !v
                  })
                }}
                aria-expanded={showMoreWork}
              >
                <span>{showMoreWork ? 'HIDE EXTRA WORK' : 'SEE ALL WORK'}</span>
                <span className="px-seeall-count">{P.work.length} TOTAL</span>
                <span className="px-seeall-arrow">{showMoreWork ? '↑' : '→'}</span>
              </button>
            </>
          )}
        </section>

        <section id="experience" className="px-section">
          <h2 className="px-section-h" data-num="05">
            <span>EXPERIENCE</span>
          </h2>
          {recentRoles.map((e, i) => (
            <article key={i} className="px-job">
              <div className="px-job-h">
                <span className="px-job-y">{e.period}</span>
                <span>
                  <span className="px-job-r">{e.role.toUpperCase()}</span>
                  <span className="px-job-c">@ {e.company}</span>
                  <div className="px-job-where">{e.where.toUpperCase()}</div>
                </span>
              </div>
              <p className="px-job-blurb">{e.blurb}</p>
              <div className="px-job-meta">
                [ {e.stack.map((s) => s.toUpperCase()).join(' · ')} ]
              </div>
            </article>
          ))}

          {hasOlderRoles && (
            <>
              <div
                className={'px-collapsed' + (showOlderRoles ? ' is-open' : '')}
                aria-hidden={!showOlderRoles}
              >
                {olderRoles.map((e, i) => (
                  <article key={i} className="px-job">
                    <div className="px-job-h">
                      <span className="px-job-y">{e.period}</span>
                      <span>
                        <span className="px-job-r">{e.role.toUpperCase()}</span>
                        <span className="px-job-c">@ {e.company}</span>
                        <div className="px-job-where">{e.where.toUpperCase()}</div>
                      </span>
                    </div>
                    <p className="px-job-blurb">{e.blurb}</p>
                    <div className="px-job-meta">
                      [ {e.stack.map((s) => s.toUpperCase()).join(' · ')} ]
                    </div>
                  </article>
                ))}
              </div>
              <button
                type="button"
                className="px-more-btn"
                onClick={() => {
                  setShowOlderRoles((v) => {
                    track('see_more_toggle', { section: 'experience', expanded: !v })
                    return !v
                  })
                }}
                aria-expanded={showOlderRoles}
              >
                <span className="chev">{showOlderRoles ? '▴' : '▾'}</span>
                <span>
                  {showOlderRoles
                    ? 'HIDE EARLIER ROLES'
                    : `SHOW ${olderRoles.length} EARLIER ROLES`}
                </span>
              </button>
            </>
          )}
        </section>

        <section id="contact" className="px-section">
          <h2 className="px-section-h" data-num="06">
            <span>GET IN TOUCH</span>
          </h2>

          <p className="px-touch">
            Email's best, no matter what you're sending —{' '}
            <a
              className="px-link"
              href={`mailto:${P.contact.email}`}
              onClick={() => track('email_click', { location: 'touch' })}
            >
              {P.contact.email}
            </a>
            .
          </p>

          <div className="px-icons">
            <a
              className="px-icon"
              href={P.contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              onClick={() => track('social_click', { platform: 'linkedin', location: 'touch' })}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <path d="m22,2v-1H2v1h-1v20h1v1h20v-1h1V2h-1Zm-9,10v8h-3v-11h3v1h1v-1h4v1h1v10h-3v-8h-3Zm-9-4v-3h3v3h-3Zm3,1v11h-3v-11h3Z" />
              </svg>
            </a>
            <a
              className="px-icon"
              href={P.contact.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              onClick={() => track('social_click', { platform: 'github', location: 'touch' })}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <polygon points="23 9 23 15 22 15 22 17 21 17 21 19 20 19 20 20 19 20 19 21 18 21 18 22 16 22 16 23 15 23 15 18 14 18 14 17 15 17 15 16 17 16 17 15 18 15 18 14 19 14 19 9 18 9 18 6 16 6 16 7 15 7 15 8 14 8 14 7 10 7 10 8 9 8 9 7 8 7 8 6 6 6 6 9 5 9 5 14 6 14 6 15 7 15 7 16 9 16 9 18 7 18 7 17 6 17 6 16 4 16 4 17 5 17 5 19 6 19 6 20 9 20 9 23 8 23 8 22 6 22 6 21 5 21 5 20 4 20 4 19 3 19 3 17 2 17 2 15 1 15 1 9 2 9 2 7 3 7 3 5 4 5 4 4 5 4 5 3 7 3 7 2 9 2 9 1 15 1 15 2 17 2 17 3 19 3 19 4 20 4 20 5 21 5 21 7 22 7 22 9 23 9" />
              </svg>
            </a>
            <a
              className="px-icon"
              href={P.contact.twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X / Twitter"
              onClick={() => track('social_click', { platform: 'twitter', location: 'touch' })}
            >
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="currentColor"
                shapeRendering="crispEdges"
              >
                <path d="m15.5,10v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h-3v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-2h-1v-1h-1v-1H1.5v1h1v1h1v1h1v2h1v1h1v2h1v1h1v2h1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h3v-1h1v-1h1v-1h1v-1h1v-1h1v-1h2v1h1v1h1v2h1v1h1v1h7v-1h-1v-1h-1v-1h-1v-2h-1v-1h-1v-2h-1v-1h-1v-2h-1v-1h1Zm0,4v1h1v2h1v1h1v2h-3v-2h-1v-1h-1v-1h-1v-2h-1v-1h-1v-1h-1v-2h-1v-1h-1v-2h3v1h1v2h1v1h1v2h1v1h1v1h1v2h1Z" />
              </svg>
            </a>
          </div>
        </section>

        <footer className="px-foot">
          <span>© {new Date().getFullYear()} ILHAM FAROBI</span>
          <span>SET IN PRESS START 2P</span>
        </footer>
      </main>
    </div>
  )
}

export default App
