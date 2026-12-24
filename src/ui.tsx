import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BRAND_LOCKUP_SRC, money, photos, type Frame, type Product } from './collection'

const paths = {
  upRight: 'M5 19 19 5M7 5h12v12',
  right: 'M3 12h18m-7-7 7 7-7 7',
  left: 'M21 12H3m7 7-7-7 7-7',
  up: 'M12 21V3m-7 7 7-7 7 7',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  close: 'M5 5l14 14M19 5 5 19',
  search: 'M16.5 16.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  menu: 'M3 8h18M3 16h18',
  down: 'm6 9 6 6 6-6',
  check: 'M5 12.5 10 17.5 19 7',
  gift: 'M20 12v10H4V12M2 7h20v5H2V7Zm10 15V7m0 0H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z',
  sliders: 'M4 7h16M4 17h16M9 4v6M15 14v6',
}

export function Icon({ name, stroke = 1.6 }: { name: keyof typeof paths; stroke?: number }) {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Photo({
  frame,
  sizes,
  eager = false,
  className,
}: {
  frame: Frame
  sizes: string
  eager?: boolean
  className?: string
}) {
  const meta = photos[frame]
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)

  if (failed) {
    return (
      <span className="photo-error" role="img" aria-label={meta.alt}>
        <Icon name="gift" />
        <span>{meta.alt}</span>
      </span>
    )
  }

  return (
    <img
      className={className}
      aria-busy={loading}
      onLoad={() => setLoading(false)}
      onError={() => setFailed(true)}
      src={meta.src}
      sizes={sizes}
      width={meta.width}
      height={meta.height}
      alt={meta.alt}
      referrerPolicy="no-referrer"
      style={{ objectPosition: meta.position }}
      draggable="false"
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
    />
  )
}

export function Wordmark() {
  return (
    <span className="brand-lockup-wrap">
      <img
        src={BRAND_LOCKUP_SRC}
        alt="Toasty Keeps — Custom Gifts & Paper Crafts"
        className="brand-lockup"
        loading="lazy"
      />
    </span>
  )
}

export function Flat({ p, lazy = false }: { p: Product; lazy?: boolean }) {
  return (
    <Photo
      frame={p.frame}
      sizes="(max-width: 740px) 48vw, 25vw"
      eager={!lazy}
      className="flat-photo"
    />
  )
}

export function Grid({ items }: { items: Product[] }) {
  if (!items.length) {
    return (
      <div className="empty-filter">
        <p>
          Nothing for this moment yet. Try another, or{' '}
          <Link to="/build" className="underline">
            build a basket just for them
          </Link>
          .
        </p>
      </div>
    )
  }
  return (
    <div className={items.length === 3 ? 'grid trio' : 'grid'}>
      {items.map((p) => (
        <Link key={p.id} to={'/product/' + p.id} className="card">
          <div className="swapper" aria-hidden="true">
            <Photo frame={p.frame} sizes="(max-width: 740px) 48vw, 25vw" className="card-primary" />
            <Photo
              frame={p.altFrame}
              sizes="(max-width: 740px) 48vw, 25vw"
              className="card-secondary"
            />
          </div>
          <div className="card-caption">
            <span className="card-title">{p.name}</span>
            <span className="tabular card-price">{money(p.price)}</span>
            <span className="muted">
              {p.occasionLabel} · {p.tagline}
            </span>
          </div>
        </Link>
      ))}
    </div>
  )
}

export function Heading({
  title,
  subtitle,
  to,
  children,
}: {
  title: string
  subtitle?: string
  to?: string
  children?: ReactNode
}) {
  return (
    <div className="section-heading row">
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="section-sub">{subtitle}</p>}
      </div>
      {to && children && (
        <Link className="arrow" to={to}>
          {children}
          <Icon name="upRight" />
        </Link>
      )}
    </div>
  )
}

export function Gallery({ slides, label }: { slides: ReactNode[]; label: string }) {
  const [index, set] = useState(0)
  const origin = useRef(0)
  const move = (n: number) => set((i) => (i + n + slides.length) % slides.length)
  return (
    <section
      className="gallery"
      aria-label={label}
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
      onTouchStart={(e) => (origin.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - origin.current
        if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1)
      }}
    >
      <div className="stage" aria-live="polite">
        <div className="slide" key={index}>
          {slides[index]}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="gallery-nav">
          <button type="button" aria-label="Previous image" onClick={() => move(-1)}>
            <Icon name="left" />
          </button>
          <span>
            0{index + 1} / 0{slides.length}
          </span>
          <button type="button" aria-label="Next image" onClick={() => move(1)}>
            <Icon name="right" />
          </button>
        </div>
      )}
    </section>
  )
}
