import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const CONTENT_URL = import.meta.env.BASE_URL + 'content/portfolio.json?v=mobile-two-column-roles'
function useReveal(active) {
  useEffect(() => {
    if (!active) return
    const items = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12 })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [active])
}
function MuteButton({ videoRef }) {
  const [muted, setMuted] = useState(true)
  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    const turnOn = video.muted
    document.querySelectorAll('video').forEach(other => { other.muted = true })
    if (turnOn) video.muted = false
    setMuted(!turnOn)
    document.querySelectorAll('[data-sound-button]').forEach(button => {
      if (button !== document.activeElement) { button.textContent = '🔇 Sound off'; button.setAttribute('aria-label', 'Turn sound on') }
    })
  }
  return <button type="button" data-sound-button className="sound-pill" onClick={toggle} aria-label={muted ? 'Turn sound on' : 'Mute video'}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
}
function useVisiblePlayback(videoRef, src) {
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let visible = false
    let loaded = false
    const loadAndPlay = () => {
      if (!loaded) { video.src = src; video.load(); loaded = true }
      if (visible) video.play().catch(() => {})
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        visible = entry.isIntersecting
        if (visible) loadAndPlay()
        else video.pause()
      })
    }, { threshold: 0.05, rootMargin: '320px 0px' })
    observer.observe(video)
    return () => observer.disconnect()
  }, [videoRef, src])
}
function SoundVideo({ src, poster, title, className = '' }) {
  const ref = useRef(null)
  useVisiblePlayback(ref, src)
  return <div className={'video-shell ' + className}><video ref={ref} poster={poster} muted loop playsInline preload="none" aria-label={title} /><MuteButton videoRef={ref} /></div>
}
function StarMark({ className = '' }) {
  return <svg className={'star-mark ' + className} viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 2.25 2.98 6.06 6.69.97-4.84 4.72 1.14 6.66L12 17.52l-5.97 3.14 1.14-6.66-4.84-4.72 6.69-.97L12 2.25Z" /></svg>
}
function RawVideo({ item }) {
  const ref = useRef(null)
  useVisiblePlayback(ref, item.src)
  const fullscreen = () => {
    const video = ref.current
    if (!video) return
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {})
    else video.webkitEnterFullscreen?.()
  }
  return <article className="raw-video-card"><div className="raw-video-frame"><video ref={ref} muted loop playsInline controls preload="none" aria-label={item.title} /><button type="button" className="fullscreen-button" onClick={fullscreen}>Full screen</button></div><div className="raw-video-caption"><span>{item.title}</span><MuteButton videoRef={ref} /></div>{item.roles?.length > 0 && <div className="role-list raw-video-roles"><span>MY ROLE</span>{item.roles.map(role => <b key={role}>{role}</b>)}</div>}</article>
}
function BTSVideo({ src, label }) {
  const ref = useRef(null)
  useVisiblePlayback(ref, src)
  return <video ref={ref} muted loop playsInline controls preload="none" aria-label={label} />
}
function Rail({ title, id, className = '', items, render }) {
  const rail = useRef(null)
  return <div className={className}><div className="rail-tools"><span>{title}</span><div><button aria-label={'Scroll ' + title + ' left'} onClick={() => rail.current?.scrollBy({ left: -rail.current.clientWidth * .78, behavior: 'smooth' })}>←</button><button aria-label={'Scroll ' + title + ' right'} onClick={() => rail.current?.scrollBy({ left: rail.current.clientWidth * .78, behavior: 'smooth' })}>→</button></div></div><div id={id} ref={rail} className="horizontal-rail">{items.map(render)}</div></div>
}
function BrandMarquee({ brands }) {
  const entries = brands.map(brand => typeof brand === 'string' ? { brand, logo: '' } : brand)
  const items = entries.concat(entries)
  return <div className="brand-marquee" aria-label="Brands and collaborators"><div className="brand-track">{items.map((entry, index) => <span className={'wordmark mark-' + (index % 5)} key={(entry.brand || 'client') + '-' + index}>{entry.logo ? <img src={entry.logo} alt={entry.brand + ' logo'} loading="lazy" /> : <><StarMark />{entry.brand}</>}</span>)}</div></div>
}
function TextTicker({ items }) {
  return <div className="type-ticker" aria-label="Video and creative specialties"><div className="type-track">{items.concat(items).map((item, index) => <span key={item + '-' + index}>{item}<b><StarMark /></b></span>)}</div></div>
}
function App() {
  const [content, setContent] = useState(null)
  const [error, setError] = useState(false)
  const [filter, setFilter] = useState('All')
  useReveal(Boolean(content) && filter)
  useEffect(() => { fetch(CONTENT_URL).then(r => { if (!r.ok) throw new Error('content'); return r.json() }).then(setContent).catch(() => setError(true)) }, [])
  if (error) return <main className="load-error"><h1>Portfolio content could not load.</h1><p>Please check the CMS content file and refresh.</p></main>
  if (!content) return <div className="loading">KAWSAR.ANIK <span>LOADING</span></div>
  const categories = ['All'].concat(Array.from(new Set(content.projects.map(project => project.collection || project.title.split(' · ')[0]))))
  const visible = filter === 'All' ? content.projects : content.projects.filter(project => (project.collection || project.title.split(' · ')[0]) === filter)
  const social = content.social
  const mailto = 'mailto:' + social.email + '?subject=Project%20inquiry%20for%20' + encodeURIComponent(content.name)
  return <>
    <header className="site-header"><a className="monogram" href="#top">Kawsar<span className="brand-dot">.anik</span><StarMark className="monogram-star" /></a><nav><a href="#work">Work</a><a href="#behind">BTS</a><a href="#design">Design</a><a href="#about">About</a><a href="#contact">Contact</a></nav><a className="header-cta" href="#contact"><span className="live-dot" /> AVAILABLE FOR PROJECTS <b>↗</b></a></header>
    <main id="top">
      <section className="hero section-wrap"><div className="hero-copy reveal"><div className="eyebrow"><span className="eyebrow-line" />CREATIVE DIRECTOR · ACTOR · VIDEO EDITOR</div><h1>Make ideas<br />feel <em>alive.</em></h1><p>{content.intro}</p><div className="hero-links"><a className="button button-lime" href="#work">Explore my work <span>↘</span></a><a className="under-link" href={social.behance} target="_blank" rel="noreferrer">Design portfolio <span>↗</span></a></div><div className="hero-social"><a href={social.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={social.facebook} target="_blank" rel="noreferrer">Facebook ↗</a><a href={social.behance} target="_blank" rel="noreferrer">Behance ↗</a></div></div><figure className="hero-portrait reveal"><img src={content.heroImage} alt={content.name + ' smiling in a black shirt over a white tee'} loading="eager" /><figcaption><span>{content.name.toUpperCase()}</span><span>01 / CREATIVE DIRECTOR</span></figcaption><div className="portrait-corner">KA<StarMark /></div></figure></section>
      <section className="ticker-zone"><div className="ticker-label">WHAT I MAKE</div><TextTicker items={content.videoTypes} /></section>
      <section className="brand-section section-wrap reveal"><div className="section-meta"><span>IN GOOD COMPANY</span><span>SELECTED CLIENTS & COLLABORATORS</span></div><BrandMarquee brands={content.brands} /></section>
      <section className="section-wrap section-block" id="ovc"><div className="section-heading reveal"><div><div className="eyebrow">01 — THE OVC REEL</div><h2>Three original cuts.<br /><em>One point of view.</em></h2></div><p>{content.ovcVideos.length} OVC videos, including every cut in the Drive folder. Videos begin muted and keep their original shape.</p></div><div className="ovc-grid reveal">{content.ovcVideos.map((item, index) => <div className="ovc-cell" key={item.title}><RawVideo item={item} /><div className="ovc-index">{String(index + 1).padStart(2, '0')}<span>OVC SHOWREEL</span></div></div>)}</div></section>
      <section className="section-wrap section-block" id="work"><div className="section-heading reveal"><div><div className="eyebrow">02 — SELECTED WORK</div><h2>Stories made<br /><em>to move people.</em></h2></div><p>{content.projects.length} client and project videos from every Drive folder. Choose a brand to show its full set of videos.</p></div><div className="filters" role="group" aria-label="Filter projects">{categories.map(category => <button key={category} onClick={() => setFilter(category)} className={filter === category ? 'active' : ''}>{category}</button>)}</div><div className="project-grid">{visible.map((project, index) => <article className="project-card reveal" key={project.title + '-' + index}><SoundVideo src={project.src} poster={project.poster} title={project.title + ' video'} className="project-frame" /><div className="project-copy"><div className="project-heading"><h3>{project.title}</h3><span>{project.category}</span></div><p>{project.description}</p>{project.roles?.length > 0 && <div className="role-list"><span>MY ROLE</span>{project.roles.map(role => <b key={role}>{role}</b>)}</div>}</div></article>)}</div></section>
      <section className="section-wrap section-block behind" id="behind"><div className="section-heading reveal"><div><div className="eyebrow">03 — BEHIND THE SCENES</div><h2>On set.<br /><em>In between.</em></h2></div><p>All shoot footage and stills, grouped below so every BTS item is visible.</p></div><div className="bts-category reveal"><div className="bts-category-heading"><h3>SHOOT BTS · VIDEOS</h3><span>{content.btsVideos.length} CLIPS</span></div><div className="bts-grid">{content.btsVideos.map((src, index) => <figure className="bts-item" key={src}><BTSVideo src={src} label={'Shoot BTS video clip ' + String(index + 1).padStart(2, '0')} /><figcaption>SHOOT BTS · CLIP {String(index + 1).padStart(2, '0')}</figcaption></figure>)}</div></div><div className="bts-category reveal"><div className="bts-category-heading"><h3>SHOOT BTS · PHOTOS</h3><span>{content.btsPhotos.length} STILLS</span></div><div className="bts-photo-grid">{content.btsPhotos.map((src, index) => <figure className="bts-item" key={src}><img src={src} alt={'Shoot BTS photo ' + String(index + 1).padStart(2, '0')} loading="lazy" /><figcaption>SHOOT BTS · STILL {String(index + 1).padStart(2, '0')}</figcaption></figure>)}</div></div></section>
      <section className="about-section section-wrap section-block" id="about"><div className="about-copy reveal"><div className="eyebrow">04 — ABOUT ME</div><h2>Creative from<br /><em>first thought to final frame.</em></h2><p>{content.about}</p><div className="skills">{content.roles.map(role => <span key={role}>{role}</span>)}</div></div><Rail title="A FEW MORE FRAMES OF ME" id="portrait-rail" className="portrait-rail reveal" items={content.portraits} render={photo => <figure className="portrait-tile" key={photo.src}><img src={photo.src} alt={content.name + ' — ' + photo.label} loading="lazy" /><figcaption>{photo.label}</figcaption></figure>} /></section>
      <section className="section-wrap section-block design-section" id="design"><div className="section-heading reveal"><div><div className="eyebrow">05 — DESIGN PORTFOLIO</div><h2>Designed with<br /><em>the same intent.</em></h2><p>Selected design work from my portfolio. Open Behance to explore the full projects.</p></div><a className="button button-outline" href={social.behance} target="_blank" rel="noreferrer">Open Behance <span>↗</span></a></div><Rail title="SELECTED BEHANCE DESIGNS" id="design-rail" className="design-rail-wrap reveal" items={content.designArtworks} render={(src, index) => <a className="design-tile" href={social.behance} target="_blank" rel="noreferrer" key={src}><div className="design-artwork-image"><img src={src} alt={'Kawsar Anik design portfolio artwork ' + (index + 1)} loading="lazy" /></div><span>DESIGN WORK · {String(index + 1).padStart(2, '0')} <b>↗ BEHANCE</b></span></a>} /></section>
      <section className="contact-section section-wrap" id="contact"><div className="eyebrow reveal">HAVE A STORY IN MIND?</div><h2 className="reveal">Let’s make it<br /><em>worth watching.</em></h2><p className="reveal">Available for creative direction, acting, campaigns, and collaborations.</p><div className="contact-buttons reveal"><a className="button button-lime" href={social.whatsapp} target="_blank" rel="noreferrer">WhatsApp <span>↗</span></a><a className="button button-outline" href={mailto}>Email me <span>↗</span></a></div><div className="contact-address reveal"><a href={social.whatsapp} target="_blank" rel="noreferrer">{social.whatsappDisplay}</a><a href={mailto}>{social.email}</a></div><div className="social-links reveal"><a href={social.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={social.facebook} target="_blank" rel="noreferrer">Facebook ↗</a><a href={social.behance} target="_blank" rel="noreferrer">Behance ↗</a></div></section>
    </main><footer className="site-footer section-wrap"><a className="monogram" href="#top">Kawsar<span className="brand-dot">.anik</span><StarMark className="monogram-star" /></a><span>CREATIVE DIRECTOR · ACTOR · VIDEO EDITOR</span><span>© {new Date().getFullYear()} {content.name.toUpperCase()}</span><a className="editor-link" href="/admin/">EDIT PORTFOLIO ↗</a></footer>
  </>
}
createRoot(document.getElementById('root')).render(<App />)








