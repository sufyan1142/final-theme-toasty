import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { MOMENTS, selectPieces } from './collection'
import { Grid, Heading, Icon, Photo } from './ui'

const SEASON_CALENDAR = [
  ['Late December to January', 'New year, fresh pages, wedding season'],
  ['Early February', 'Valentine’s and pre-Ramadan orders'],
  ['February to March', 'Ramadan and Eid (dates follow the moon)'],
  ['April to May', 'Thank-you gifts, Mother’s Day, Eid al-Adha'],
  ['August to September', 'Back to study and desk refresh'],
  ['November to December', 'Weddings and year-end office gifts'],
] as const

const NOTE_PROMPTS = [
  {
    moment: 'For a birthday',
    tip: 'Name one small thing you’re glad they brought into your year.',
    example: '“Wishing you a slow morning, good chai and a very kind year ahead.”',
  },
  {
    moment: 'For a thank you',
    tip: 'Be specific about the moment—two honest sentences are enough.',
    example: '“A small thank you for always stepping in without being asked. Grateful for you.”',
  },
  {
    moment: 'For a wedding or new home',
    tip: 'Wish them warmth in the ordinary days after the celebrations quiet down.',
    example: '“May your home always feel warm, unhurried and full of good company.”',
  },
  {
    moment: 'For new parents',
    tip: 'Remind them you are thinking of them too, not only the little one.',
    example: '“Welcome to your little one. Something gentle for the quiet hours this week.”',
  },
] as const

export function Home() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  function handleSubscribe(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <>
      <section className="cover">
        <div className="hero-copy">
          <h1>Wrapped in warmth, folded for keeping.</h1>
          <p className="cover-intro">
            You know that feeling when someone remembers you? Let’s help you give it. Pick a
            basket, add your words, and we’ll wrap it by hand and send it anywhere in Pakistan.
          </p>
          <div className="hero-actions">
            <Link to="/build" className="solid hero-btn">
              Make their day <Icon name="right" />
            </Link>
            <Link to="/shop/ready-made-sets" className="outline-btn hero-btn">
              Show me ready-made sets
            </Link>
          </div>
        </div>

        <div className="pair">
          {(
            [
              ['Ready-made sets', 'Short on time, full of love', 'weddingKeepsake', '/shop/ready-made-sets'],
              ['Stationery', 'For lists, ideas and letters', 'stationeryNotebook', '/shop/stationery'],
            ] as const
          ).map(([name, sub, frame, to]) => (
            <Link key={name} to={to} className="portrait" aria-label={'Explore ' + name}>
              <Photo frame={frame} sizes="(max-width: 640px) 100vw, 50vw" eager />
              <div className="portrait-caption">
                <div className="category">
                  <span>{name}</span>
                  <Icon name="upRight" stroke={1.8} />
                </div>
                <span className="category-sub">{sub}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="moments-band" aria-label="Shop by moment">
        <span className="moments-label">Shop by moment</span>
        <nav className="moments-links" aria-label="Gifting moments">
          {MOMENTS.map((moment) => (
            <Link
              key={moment}
              to={'/shop?occasion=' + encodeURIComponent(moment)}
              className="moment-link"
            >
              {moment}
            </Link>
          ))}
        </nav>
      </section>

      <section className="selection" aria-labelledby="seasonal-heading">
        <div className="section-heading row">
          <div>
            <span className="eyebrow-note">This season</span>
            <h2 id="seasonal-heading">Fresh Pages</h2>
            <p className="section-sub">
              A new year, a clean page. Treat yourself, or someone you love, to a warm mug, a good
              notebook and a slower morning.
            </p>
          </div>
          <Link className="arrow" to="/shop/stationery">
            Explore stationery <Icon name="upRight" />
          </Link>
        </div>
        <Grid
          items={selectPieces([
            'slow-morning-basket',
            'office-colleagues',
            'linen-everyday-notebook',
            'cotton-card-folio',
          ])}
        />
      </section>

      <section className="selection" aria-labelledby="sets-heading">
        <Heading
          title="Ready-made sets"
          subtitle="Short on time but full of love? We’ve done the thinking, so you can just pick the one that feels like them."
          to="/shop/ready-made-sets"
        >
          Show me all ready-made sets
        </Heading>
        <Grid
          items={selectPieces([
            'office-colleagues',
            'birthday-celebration',
            'royal-oud-edit',
            'wedding-keepsake',
            'surprise-me-box',
            'his-and-hers-luxury',
            'his-signature-box',
            'family-snack-crate',
          ])}
        />
      </section>

      <section className="how-band wide" aria-labelledby="how-heading">
        <div className="how-inner">
          <div className="how-head">
            <h2 id="how-heading">How it works</h2>
            <p className="how-details">
              We tie every ribbon by hand, so it feels like it came from you.
            </p>
          </div>
          <ol className="how-steps">
            <li>
              <span className="step-num">01</span>
              <h3>Think of them, and choose a basket.</h3>
              <p>
                Pick a keepsake box, pine crate, woven willow basket—or keep it light in tissue and
                ribbon alone.
              </p>
            </li>
            <li>
              <span className="step-num">02</span>
              <h3>Fill it with things that made you say “that’s so them”.</h3>
              <p>
                Start from scratch or tailor any ready-made set with notebooks, mugs, chocolates,
                dry fruits, oud or candles.
              </p>
            </li>
            <li>
              <span className="step-num">03</span>
              <h3>Tell us what you want to say. We’ll wrap it and send your love along.</h3>
              <p>
                Write from the heart and we’ll copy your words by hand onto cream cotton card before
                sending it across Pakistan.
              </p>
            </li>
          </ol>
          <div className="how-media">
            <Link className="film" to="/build" aria-label="Build a custom gift basket">
              <Photo frame="atelier" sizes="(max-width: 740px) 100vw, 60vw" />
            </Link>
            <div className="how-media-copy">
              <span className="eyebrow-note">Little details</span>
              <h3>Make it feel like them.</h3>
              <p>
                You know their favourite things, the way they take their tea, what makes them smile.
                Choose the pieces and we’ll bring them together.
              </p>
              <Link className="arrow" to="/build">
                Build a basket <Icon name="upRight" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="newsletter-band" aria-labelledby="newsletter-heading">
        <div className="newsletter-copy">
          <h2 id="newsletter-heading">Come sit at our wrapping table.</h2>
          <p>
            Twice a month we’ll send you gift ideas and pretty paper things, never a pile of emails.
          </p>
        </div>
        {subscribed ? (
          <p className="newsletter-done" role="status">
            Lovely to have you at our table. We’ll write when the next seasonal edit is ready.
          </p>
        ) : (
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button type="submit" className="solid">
              Join
            </button>
          </form>
        )}
      </section>
    </>
  )
}

export function Lookbook() {
  return (
    <div className="book">
      <div className="journal-header">
        <div>
          <span className="eyebrow-note">Journal &amp; Kind Customs</span>
          <h1>From our wrapping table</h1>
          <p className="journal-lead">
            Quiet guides on choosing a gift, writing a note worth keeping, and what is on the shelf
            each season.
          </p>
        </div>
      </div>

      <article className="journal-feature" id="note-guide">
        <div className="journal-feature-media">
          <Photo frame="stationeryCard" sizes="(max-width: 780px) 100vw, 48vw" eager />
        </div>
        <div className="journal-feature-body">
          <span className="eyebrow-note">Kind customs · First note</span>
          <h2>How to write a note they’ll keep</h2>
          <p>
            Staring at a blank card? Start with their name. Add one thing you remember about them,
            then say what you wish for them. Three lines are enough.
          </p>
          <div className="card-preview compact">
            <span className="card-preview-label">For example</span>
            <p className="card-msg">
              “Ayesha, I still think about our chai on rainy days. I hope this year is gentle with
              you.”
            </p>
          </div>
          <p>
            Every Toasty Keeps order includes a 320 gsm cream cotton card written out by hand at our
            wrapping table—just as you’d say it yourself.
          </p>
        </div>
      </article>

      <section className="prompts-grid" aria-label="Handwritten note ideas">
        {NOTE_PROMPTS.map((item) => (
          <div key={item.moment} className="prompt-card">
            <span className="eyebrow-note">{item.moment}</span>
            <p className="prompt-tip">{item.tip}</p>
            <blockquote className="prompt-example">{item.example}</blockquote>
          </div>
        ))}
      </section>

      <section className="wrapping-story" id="wrapping-table">
        <div className="wrapping-copy">
          <span className="eyebrow-note">The wrapping table</span>
          <h2>The wrap is part of the gift.</h2>
          <p>
            We cushion glass jars and fragrances in cream crinkle paper, fold sheer tulle over the
            top, tie each bow by hand, and slip your handwritten note under the ribbon so the
            warmth arrives before a single piece is lifted out.
          </p>
          <p>
            Whether you choose a slatted pine crate, a cream linen tray, a woven willow basket, or
            tissue and ribbon alone, nothing leaves our table with a price sticker inside.
          </p>
          <Link to="/build" className="arrow">
            Build a basket at the table <Icon name="upRight" />
          </Link>
        </div>
        <div className="wrapping-gallery">
          <Photo frame="atelier" sizes="(max-width: 780px) 100vw, 52vw" />
        </div>
      </section>

      <section className="calendar-section" id="seasons">
        <div className="calendar-head">
          <span className="eyebrow-note">Through the year</span>
          <h2>Our seasonal shelf</h2>
          <p className="muted">
            We keep our shelf small and change what sits on it with the calendar in Pakistan—one
            thoughtful edit at a time.
          </p>
        </div>
        <div className="season-list">
          {SEASON_CALENDAR.map(([when, theme]) => (
            <div key={when} className="season-row">
              <strong>{when}</strong>
              <span className="muted">{theme}</span>
            </div>
          ))}
        </div>
      </section>

      <Link className="closing-link row" to="/shop/ready-made-sets">
        See this season’s ready-made sets
        <Icon name="upRight" />
      </Link>
    </div>
  )
}
