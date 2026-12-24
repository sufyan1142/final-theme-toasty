import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FREE_SHIPPING_THRESHOLD, money, pieces, type Frame } from './collection'
import { Gallery, Icon, Photo } from './ui'

const FAQS = [
  {
    q: 'Can I add a note?',
    a: 'Of course. Type it before checkout, just as you’d say it, and we’ll write it out by hand onto 320 gsm cotton card stock (up to 220 characters, complimentary with every order).',
  },
  {
    q: 'How can I pay?',
    a: 'Cash on Delivery, JazzCash, Easypaisa or Raast.',
  },
  {
    q: 'How long does delivery take?',
    a: `Packing takes 1 working day. Delivery then takes 1–2 working days in Lahore, Karachi and Islamabad, and 2–4 working days across the rest of Pakistan. Orders over ${money(FREE_SHIPPING_THRESHOLD)} ship free.`,
  },
  {
    q: 'Will the price show in the parcel?',
    a: 'Never. Tick “It’s a surprise” at checkout (checked by default) and we leave prices and paper invoices out of the parcel.',
  },
  {
    q: 'What if something arrives damaged?',
    a: 'We’re so sorry, that’s not what you wanted for them. Send us a photo within 48 hours and we’ll replace it or refund you straight away.',
  },
  {
    q: 'Do you do bulk orders?',
    a: 'We’d love to help you thank your whole team or welcome wedding guests. Tell us the date, quantity, budget per gift and city below.',
  },
]

const corporateBaskets = pieces.filter((p) => !p.isAddon && !p.isStationery)

function BulkOrdersEnquiry() {
  const [occasion, setOccasion] = useState('Office & team thank-yous')
  const [quantity, setQuantity] = useState(25)
  const [budget, setBudget] = useState('PKR 5,000 – 7,500 per gift')
  const [city, setCity] = useState('')
  const [preferredDate, setPreferredDate] = useState('')
  const [basketId, setBasketId] = useState('office-colleagues')
  const [contactName, setContactName] = useState('')
  const [contactInfo, setContactInfo] = useState('')
  const [sent, setSent] = useState(false)

  const selectedBasket =
    corporateBaskets.find((b) => b.id === basketId) ?? corporateBaskets[0]
  const discountRate = quantity >= 50 ? 0.18 : quantity >= 25 ? 0.12 : quantity >= 10 ? 0.08 : 0
  const unitAfterDiscount = Math.round(selectedBasket.price * (1 - discountRate))
  const totalEstimate = unitAfterDiscount * quantity

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!contactName.trim() || !contactInfo.trim()) return
    setSent(true)
  }

  return (
    <section className="corporate-section" id="corporate">
      <div className="chapter-label">
        <div>
          <span className="eyebrow-note">Corporate &amp; wedding orders</span>
          <h2>For all your people</h2>
        </div>
      </div>

      <div className="corporate-grid">
        <div>
          <p className="corporate-lead">
            Thanking a team or welcoming wedding guests? We’ll help every box feel personal. Tell
            us the date, quantity, budget per gift and city.
          </p>
          <div className="tier-table">
            <div className="row">
              <span>10–24 gifts</span>
              <strong className="tabular">8% volume savings</strong>
            </div>
            <div className="row">
              <span>25–49 gifts</span>
              <strong className="tabular">12% volume savings</strong>
            </div>
            <div className="row">
              <span>50+ gifts</span>
              <strong className="tabular">18% savings + bespoke cards</strong>
            </div>
          </div>
        </div>

        <div className="estimator-box">
          {sent ? (
            <div className="estimator-done">
              <h3>Thank you, {contactName}.</h3>
              <p>
                We’ve noted your plan for <strong>{quantity} gifts</strong> ({occasion}, {budget}
                {city ? ` in ${city}` : ''}
                {preferredDate ? `, around ${preferredDate}` : ''}). We’ll reach out at{' '}
                <strong>{contactInfo}</strong> within one working day with calm options.
              </p>
              <button
                type="button"
                className="underline"
                onClick={() => {
                  setSent(false)
                  setContactName('')
                  setContactInfo('')
                }}
              >
                Plan another order
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <h3>Tell us about your event</h3>
              <div className="gift-form-grid">
                <label className="field">
                  <span>Occasion</span>
                  <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                    <option value="Office & team thank-yous">Office &amp; team thank-yous</option>
                    <option value="Wedding & dholki favours">Wedding &amp; dholki favours</option>
                    <option value="Ramadan & Eid gifts">Ramadan &amp; Eid gifts</option>
                    <option value="Year-end client gifts">Year-end client gifts</option>
                  </select>
                </label>
                <label className="field">
                  <span>Budget per gift</span>
                  <select value={budget} onChange={(e) => setBudget(e.target.value)}>
                    <option value="PKR 2,500 – 4,500 per gift">PKR 2,500 – 4,500</option>
                    <option value="PKR 5,000 – 7,500 per gift">PKR 5,000 – 7,500</option>
                    <option value="PKR 8,000 – 12,000 per gift">PKR 8,000 – 12,000</option>
                    <option value="PKR 12,000+ per gift">PKR 12,000+</option>
                  </select>
                </label>
                <label className="field">
                  <span>City</span>
                  <input
                    type="text"
                    placeholder="Lahore / Karachi / Islamabad"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Date</span>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                  />
                </label>
              </div>

              <label className="field">
                <span>Reference set (for rough estimate)</span>
                <select value={basketId} onChange={(e) => setBasketId(e.target.value)}>
                  {corporateBaskets.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({money(b.price)})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>
                  Quantity: <strong className="tabular">{quantity} gifts</strong>{' '}
                  {discountRate > 0 && `(${Math.round(discountRate * 100)}% off)`}
                </span>
                <input
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </label>

              <div className="estimate-readout row">
                <div>
                  <span className="muted">Rough guide total</span>
                  <strong className="tabular">{money(totalEstimate)}</strong>
                </div>
                <span className="muted tabular">{money(unitAfterDiscount)} / gift</span>
              </div>

              <div className="gift-form-grid">
                <label className="field">
                  <span>Your name or company</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hira at Studio Nine"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Phone or email</span>
                  <input
                    type="text"
                    required
                    placeholder="03XX-XXXXXXX or email"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                  />
                </label>
              </div>

              <button type="submit" className="solid row">
                Plan it with us <Icon name="right" />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export function About() {
  return (
    <div className="about">
      <div className="collection-head">
        <span className="eyebrow-note">About Toasty Keeps</span>
        <h1>A little about us</h1>
      </div>

      <nav className="contents" aria-label="About sections">
        <a href="#story">Our belief</a>
        <a href="#faq">Questions &amp; answers</a>
        <a href="#corporate">For all your people</a>
        <a href="#contact">Say hello</a>
      </nav>

      <div className="about-lead" id="story">
        <Gallery
          label="Toasty Keeps wrapping table and sets"
          slides={(['atelier', 'slowMorning', 'weddingKeepsake'] as Frame[]).map((f) => (
            <Photo key={f} frame={f} sizes="(max-width:740px) 100vw, 50vw" eager />
          ))}
        />
        <article>
          <h2>Have you ever opened a gift and felt, “they really know me”?</h2>
          <p>
            That’s the feeling we’re here for. We gather useful, lovely things, wrap them by hand
            and add your words, so your person knows you were thinking of them, even from far away.
          </p>
          <p>
            From our wrapping table in Pakistan, every basket and stationery parcel is packed fresh
            to order—never pre-boxed on a dusty shelf, and never with a price slip tucked inside.
          </p>
          <div className="hero-actions" style={{ marginTop: '1.4rem' }}>
            <Link to="/build" className="solid hero-btn">
              Make their day <Icon name="right" />
            </Link>
            <Link to="/journal" className="outline-btn hero-btn">
              Read the journal
            </Link>
          </div>
        </article>
      </div>

      <section className="faq-section" id="faq" aria-labelledby="faq-heading">
        <div className="chapter-label">
          <div>
            <span className="eyebrow-note">Before you ask</span>
            <h2 id="faq-heading">Frequently asked questions</h2>
          </div>
        </div>

        <div className="faq-list">
          {FAQS.map((item, idx) => (
            <details key={item.q} open={idx === 0}>
              <summary>
                <span>{item.q}</span>
                <Icon name="plus" />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <BulkOrdersEnquiry />

      <section className="newsletter-band" id="contact" aria-labelledby="contact-heading">
        <div className="newsletter-copy">
          <span className="eyebrow-note">Contact</span>
          <h2 id="contact-heading">Say hello</h2>
          <p>Not sure what to send? Tell us about them and we’ll help you choose.</p>
        </div>
        <div className="contact-details-col">
          <p>
            <strong>WhatsApp:</strong> +92 300 000 0000
          </p>
          <p>
            <strong>Email:</strong> hello@toastykeeps.pk
          </p>
          <p>
            <strong>Instagram:</strong> @toastykeeps
          </p>
          <p className="muted">We usually reply within a few hours.</p>
        </div>
      </section>
    </div>
  )
}
