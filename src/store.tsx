import { useState, type FormEvent } from 'react'
import { Link, useLocation, useOutletContext, useParams, useSearchParams } from 'react-router-dom'
import {
  ALL_OCCASIONS,
  BASKET_TYPES,
  COLLECTION_INTROS,
  FREE_SHIPPING_THRESHOLD,
  RIBBON_STYLES,
  basketTypeById,
  categories,
  categoryPath,
  formatDeliveryDate,
  getEarliestDeliveryDate,
  money,
  pairings,
  pieces,
  product,
  selectPieces,
  type BasketTypeId,
  type Occasion,
  type Product,
  type RibbonStyle,
} from './collection'
import { Flat, Gallery, Grid, Heading, Icon, Photo } from './ui'
import type { Store } from './main'

export function Missing() {
  return (
    <section className="empty">
      <h1>This page wandered off with the ribbon.</h1>
      <p className="muted">Let’s get you back to the good things.</p>
      <Link to="/" className="solid hero-btn">
        Take me home <Icon name="right" />
      </Link>
    </section>
  )
}

export function Shop() {
  const { category } = useParams()
  const targetPath = category ? '/shop/' + decodeURIComponent(category).toLowerCase() : '/shop'
  const [params, setParams] = useSearchParams()
  const title = categories.find((c) => categoryPath(c) === targetPath)
  if (!title) return <Missing />

  const intro = COLLECTION_INTROS[title] || COLLECTION_INTROS['Shop all']
  const sort = params.get('sort') || ''
  const occasionParam = (params.get('occasion') || '') as Occasion | ''

  const items = pieces.filter((p) => {
    if (title !== 'Shop all' && p.line !== title) return false
    if (occasionParam && !p.occasions.includes(occasionParam)) return false
    return true
  })

  if (sort === 'asc' || sort === 'desc') {
    items.sort((a, b) => (sort === 'asc' ? 1 : -1) * (a.price - b.price))
  }

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next)
  }

  return (
    <section className="shop">
      <div className="collection-head">
        <h1>{intro.title}</h1>
        <p className="collection-lead">{intro.lead}</p>
      </div>

      <div className="filters row">
        <nav aria-label="Collection">
          {categories.map((c) => (
            <Link key={c} to={categoryPath(c)} aria-current={title === c ? 'page' : undefined}>
              {c}
            </Link>
          ))}
        </nav>
        <label>
          {sort === 'asc' ? 'Lowest first' : sort === 'desc' ? 'Highest first' : 'Order by'}{' '}
          <Icon name="down" />
          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="">Curated</option>
            <option value="asc">Price: lowest first</option>
            <option value="desc">Price: highest first</option>
          </select>
        </label>
      </div>

      <div className="subfilters">
        <div className="segment-bar" role="group" aria-label="Filter by moment">
          <button
            type="button"
            className={!occasionParam ? 'active' : undefined}
            onClick={() => updateParam('occasion', '')}
          >
            All moments
          </button>
          {ALL_OCCASIONS.map((occ) => (
            <button
              type="button"
              key={occ}
              className={occasionParam === occ ? 'active' : undefined}
              onClick={() => updateParam('occasion', occasionParam === occ ? '' : occ)}
            >
              {occ}
            </button>
          ))}
        </div>

        <div className="dietary-row">
          <span className="muted">
            Wrapped by hand, just for them. Every set can be tailored piece by piece.
          </span>
          {occasionParam && (
            <button
              type="button"
              className="underline reset-link"
              onClick={() => updateParam('occasion', '')}
            >
              Clear filter
            </button>
          )}
          <span className="muted count-label tabular">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>
      </div>

      <Grid items={items} />
    </section>
  )
}

export function ProductPage() {
  const { id } = useParams()
  const p = product(id)
  return p ? <ProductView key={id} p={p} /> : <Missing />
}

function ProductView({ p }: { p: Product }) {
  const { open, add } = useOutletContext<Store>()
  const [basketId, setBasketId] = useState<BasketTypeId>(p.defaultBasket)
  const [paperOption, setPaperOption] = useState<string>(p.paperOptions?.[0] || '')
  const [ribbon, setRibbon] = useState<RibbonStyle>('Crimson satin & tulle')
  const [deliveryDate, setDeliveryDate] = useState(getEarliestDeliveryDate)
  const [includeNote, setIncludeNote] = useState(true)
  const [recipient, setRecipient] = useState('')
  const [sender, setSender] = useState('')
  const [note, setNote] = useState('')

  const selectedBasket = basketTypeById(basketId)
  const defaultBasket = basketTypeById(p.defaultBasket)
  const basketPriceDelta =
    p.isAddon || p.isStationery
      ? selectedBasket.builderPrice
      : selectedBasket.bundleDelta - defaultBasket.bundleDelta
  const unitPrice = Math.max(0, p.price + basketPriceDelta)

  function handleSelectBasket(id: BasketTypeId) {
    if (id !== 'none' && basketId === id) {
      setBasketId('none')
    } else {
      setBasketId(id)
    }
  }

  function handleAdd() {
    const packagingLabel = p.isStationery
      ? paperOption
        ? `${paperOption} · Tissue wrapped`
        : 'Tissue wrapped'
      : basketId === 'none'
        ? 'No basket (Wrap only)'
        : selectedBasket.name

    add(p, {
      basketName: packagingLabel,
      unitPrice,
      ribbon: p.isStationery ? 'Paper belly-band' : ribbon,
      deliveryDate,
      recipient: includeNote ? recipient.trim() : '',
      sender: includeNote ? sender.trim() : '',
      note: includeNote
        ? note.trim()
          ? `${p.defaultCardHeading}: ${note.trim()}`
          : recipient.trim()
            ? p.defaultCardHeading
            : ''
        : '',
    })
  }

  return (
    <>
      <div className="product">
        <Gallery
          label={p.name + ' imagery'}
          slides={[
            <Photo key="primary" frame={p.frame} sizes="(max-width:740px) 100vw, 55vw" eager />,
            <Photo key="secondary" frame={p.altFrame} sizes="(max-width:740px) 100vw, 55vw" />,
          ]}
        />
        <section>
          <Link className="arrow breadcrumb" to={categoryPath(p.line)}>
            <Icon name="left" />
            {p.line}
          </Link>
          <h1>{p.name}</h1>
          <div className="row product-meta-top">
            <span className="muted">
              {p.occasionLabel} · {p.tagline}
            </span>
            <span className="tabular product-price">{money(unitPrice)}</span>
          </div>
          <p className="product-opening">{p.openingLine}</p>

          {p.paperOptions && p.paperOptions.length > 0 && (
            <>
              <div className="option-label">Paper style</div>
              <div className="sizes" role="group" aria-label="Choose paper style">
                {p.paperOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt}
                    aria-pressed={paperOption === opt}
                    onClick={() => setPaperOption(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </>
          )}

          {!p.isStationery && (
            <>
              <div className="row option-head">
                <span>Type of basket or box (Optional)</span>
                <button type="button" className="underline" onClick={() => open('Dress your gift')}>
                  Compare options
                </button>
              </div>
              <div className="basket-choice-list" role="group" aria-label="Optional basket type">
                {BASKET_TYPES.map((opt) => {
                  const active = opt.id === basketId
                  const delta = p.isAddon
                    ? opt.builderPrice
                    : opt.bundleDelta - defaultBasket.bundleDelta
                  const priceText =
                    delta === 0
                      ? opt.id === 'none'
                        ? 'PKR 0'
                        : 'Included'
                      : delta > 0
                        ? '+' + money(delta)
                        : '−' + money(Math.abs(delta))
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      className={'basket-choice' + (active ? ' active' : '')}
                      aria-pressed={active}
                      onClick={() => handleSelectBasket(opt.id)}
                    >
                      <div>
                        <strong>{opt.name}</strong>
                        <span className="muted">{opt.material}</span>
                      </div>
                      <span className="tabular">{priceText}</span>
                    </button>
                  )
                })}
              </div>

              <div className="option-label">Ribbon finish</div>
              <div className="sizes" role="group" aria-label="Select ribbon finish">
                {RIBBON_STYLES.map((style) => (
                  <button
                    type="button"
                    key={style}
                    aria-pressed={ribbon === style}
                    onClick={() => setRibbon(style)}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </>
          )}

          <div className="gift-note-box">
            <label className="note-toggle">
              <input
                type="checkbox"
                checked={includeNote}
                onChange={(e) => setIncludeNote(e.target.checked)}
              />
              <span>Tell us who it’s for — add a handwritten note (free)</span>
            </label>
            {includeNote && (
              <div className="gift-note-fields">
                <div className="gift-note-pair">
                  <input
                    type="text"
                    aria-label="Who is it for"
                    placeholder="Who is it for? (e.g. Hamza)"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                  />
                  <input
                    type="text"
                    aria-label="From"
                    placeholder="From (optional)"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                  />
                </div>
                <textarea
                  rows={2}
                  maxLength={220}
                  aria-label="Handwritten note"
                  placeholder="Write from the heart. A line or two is plenty…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                {(recipient || note) && (
                  <div className="card-preview compact">
                    <span className="card-preview-label">{p.defaultCardHeading}</span>
                    {recipient && <p className="card-to">Dear {recipient},</p>}
                    {note && <p className="card-msg">“{note}”</p>}
                    {sender && <p className="card-from">— {sender}</p>}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="delivery-row">
            <label className="field">
              <span>Is there a special day? Tell us and we’ll do our best.</span>
              <input
                type="date"
                min={getEarliestDeliveryDate()}
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
              />
            </label>
            <div className="delivery-hint">
              <span>Wrapped fresh to order</span>
              <strong className="tabular">{formatDeliveryDate(deliveryDate)}</strong>
            </div>
          </div>

          <div className="pdp-actions">
            <button type="button" className="solid row" onClick={handleAdd}>
              Add to bag · {money(unitPrice)} <Icon name="plus" />
            </button>
            {!p.isAddon && !p.isStationery && (
              <Link className="outline-btn row" to={'/build?base=' + p.id}>
                Customize items in this set <Icon name="sliders" />
              </Link>
            )}
          </div>

          <details open>
            <summary>
              Inside ({p.contents.length} {p.contents.length === 1 ? 'detail' : 'pieces'})
              <Icon name="plus" />
            </summary>
            <ul className="contents-list">
              {p.contents.map((item) => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  <span className="muted">{item.note}</span>
                </li>
              ))}
            </ul>
          </details>

          <details open={!p.isAddon}>
            <summary>
              Wrapping
              <Icon name="plus" />
            </summary>
            <p>{p.wrappingNote}</p>
          </details>

          <details>
            <summary>
              Delivery
              <Icon name="plus" />
            </summary>
            <p>{p.deliveryNote}</p>
          </details>
        </section>
      </div>

      <Heading title="Goes nicely alongside" to="/shop/stationery">
        Browse stationery
      </Heading>
      <Grid
        items={selectPieces(
          pairings[p.id] || ['linen-everyday-notebook', 'cotton-card-folio', 'golden-dusk-addon'],
        )}
      />
    </>
  )
}

type ShippingOption = 'standard' | 'same-day'
type PaymentMethod = 'Cash on Delivery' | 'JazzCash' | 'Easypaisa' | 'Raast'

const PAYMENT_METHODS: Array<{ id: PaymentMethod; note: string }> = [
  { id: 'Cash on Delivery', note: 'Pay at the doorstep anywhere in Pakistan' },
  { id: 'JazzCash', note: 'Instant mobile wallet transfer' },
  { id: 'Easypaisa', note: 'Instant mobile wallet transfer' },
  { id: 'Raast', note: 'Direct fee-free Pakistani bank transfer' },
]

export function Checkout() {
  const { lines, total, open, clearBag } = useOutletContext<Store>()
  const location = useLocation()
  const [shipping, setShipping] = useState<ShippingOption>('standard')
  const [payment, setPayment] = useState<PaymentMethod>('Cash on Delivery')
  const [customerName, setCustomerName] = useState('')
  const [recipientName, setRecipientName] = useState(
    lines.find((l) => l.recipient)?.recipient || '',
  )
  const [phone, setPhone] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [hidePrices, setHidePrices] = useState(true)
  const [instructions, setInstructions] = useState('Call before arriving')
  const [formError, setFormError] = useState('')
  const [confirmation, setConfirmation] = useState<{
    orderId: string
    total: number
    buyerName: string
    recipient: string
    address: string
    shippingLabel: string
    payment: PaymentMethod
    count: number
  } | null>(null)

  const standardCost = total >= FREE_SHIPPING_THRESHOLD ? 0 : 350
  const shippingCost = shipping === 'standard' ? standardCost : 600
  const shippingLabel =
    shipping === 'standard'
      ? standardCost === 0
        ? 'Free delivery across Pakistan'
        : 'Standard courier (1–4 working days)'
      : 'Same-day local hand delivery'
  const grandTotal = total + shippingCost

  if (confirmation) {
    return (
      <section className="checkout-confirmed">
        <span className="eyebrow-note">
          That’s a lovely thing you just did. We’ll take it from here · #{confirmation.orderId}
        </span>
        <h1>Thank you, {confirmation.buyerName}. You’ve just done something kind.</h1>
        <p className="confirm-lead">
          We’ve got your order for <strong>{confirmation.recipient}</strong> and we’re gathering
          your pieces now.
        </p>

        <div className="confirm-summary">
          <div className="row">
            <span className="muted">Delivering to</span>
            <span>{confirmation.address}</span>
          </div>
          <div className="row">
            <span className="muted">Delivery</span>
            <span>{confirmation.shippingLabel}</span>
          </div>
          <div className="row">
            <span className="muted">Payment</span>
            <span>{confirmation.payment}</span>
          </div>
          <div className="row">
            <span className="muted">Pieces wrapped</span>
            <span className="tabular">{confirmation.count}</span>
          </div>
          <div className="row">
            <span className="muted">Order total</span>
            <strong className="tabular">{money(confirmation.total)}</strong>
          </div>
        </div>

        <div className="order-journey">
          <div>
            <strong>When it ships</strong>
            <p className="muted">
              “It’s on its way! Your parcel is wrapped, tied and off to make someone smile.”
            </p>
          </div>
          <div>
            <strong>After delivery</strong>
            <p className="muted">“Did it make them smile? We’d love to hear how it went.”</p>
          </div>
        </div>

        <div className="confirm-actions">
          <Link to="/shop/ready-made-sets" className="solid row">
            Show me ready-made sets <Icon name="right" />
          </Link>
          <Link to="/build" className="arrow">
            Make another basket <Icon name="upRight" />
          </Link>
        </div>
      </section>
    )
  }

  if (!lines.length) {
    return (
      <section className="empty">
        <h1>Your bag is empty for now.</h1>
        <p className="muted">Who’s on your mind today?</p>
        <div className="hero-actions">
          <Link to="/shop/ready-made-sets" className="solid hero-btn">
            Show me ready-made sets <Icon name="right" />
          </Link>
          <Link to="/build" className="outline-btn hero-btn">
            Make their day
          </Link>
        </div>
      </section>
    )
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!customerName.trim() || !recipientName.trim() || !street.trim() || !city.trim()) {
      setFormError('Please share your name, who the parcel is for, street address and city.')
      return
    }
    setFormError('')
    const code = 'TK-' + String(Math.floor(1000 + Math.random() * 8999))
    const itemCount = lines.reduce((sum, l) => sum + l.qty, 0)
    const orderRecord = {
      orderId: code,
      phone: phone.trim(),
      buyerName: customerName.trim(),
      recipient: recipientName.trim(),
      address: `${street.trim()}, ${city.trim()}`,
      status: 'Gathering your pieces at our wrapping table',
      total: grandTotal,
    }
    try {
      const existing = JSON.parse(localStorage.getItem('toastykeeps.orders.v1') || '[]')
      localStorage.setItem(
        'toastykeeps.orders.v1',
        JSON.stringify([orderRecord, ...(Array.isArray(existing) ? existing : [])].slice(0, 10)),
      )
    } catch {
      // ignore storage quota errors
    }
    setConfirmation({
      orderId: code,
      total: grandTotal,
      buyerName: customerName.trim(),
      recipient: recipientName.trim(),
      address: `${street.trim()}, ${city.trim()}`,
      shippingLabel,
      payment,
      count: itemCount,
    })
    clearBag()
  }

  return (
    <section key={location.key} className="checkout">
      <h1>Almost theirs</h1>
      <p className="collection-lead">
        Write from the heart, tell us where it’s going, and we’ll take it from here. Free delivery
        over {money(FREE_SHIPPING_THRESHOLD)}.
      </p>
      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit} noValidate>
          <div className="checkout-section">
            <h2>01. Tell us who it’s for</h2>
            <div className="gift-form-grid">
              <label className="field">
                <span>Your name</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sufyan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Recipient full name</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ayesha Tariq"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
              </label>
              <label className="field">
                <span>Contact phone</span>
                <input
                  type="tel"
                  placeholder="03XX-XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
              <label className="field">
                <span>City</span>
                <input
                  type="text"
                  required
                  placeholder="Lahore / Karachi / Islamabad"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </label>
              <label className="field field-full">
                <span>House / Street / Sector</span>
                <input
                  type="text"
                  required
                  placeholder="House 14-B, Street 8, DHA Phase 6"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                />
              </label>
              <label className="field field-full">
                <span>Delivery notes</span>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              </label>
              <label className="note-toggle field-full">
                <input
                  type="checkbox"
                  checked={hidePrices}
                  onChange={(e) => setHidePrices(e.target.checked)}
                />
                <span>It’s a surprise, please leave the price out.</span>
              </label>
            </div>
          </div>

          <div className="checkout-section">
            <h2>02. Delivery</h2>
            <div className="shipping-options">
              <label className={'ship-opt' + (shipping === 'standard' ? ' active' : '')}>
                <input
                  type="radio"
                  name="shipping"
                  checked={shipping === 'standard'}
                  onChange={() => setShipping('standard')}
                />
                <div>
                  <strong>Standard courier across Pakistan</strong>
                  <span className="muted">
                    1–2 days in Lahore, Karachi &amp; Islamabad; 2–4 days elsewhere · Free over{' '}
                    {money(FREE_SHIPPING_THRESHOLD)}
                  </span>
                </div>
                <span className="tabular">{standardCost === 0 ? 'Free' : money(standardCost)}</span>
              </label>

              <label className={'ship-opt' + (shipping === 'same-day' ? ' active' : '')}>
                <input
                  type="radio"
                  name="shipping"
                  checked={shipping === 'same-day'}
                  onChange={() => setShipping('same-day')}
                />
                <div>
                  <strong>Same-day local hand delivery</strong>
                  <span className="muted">Delivered upright with ribbon and bow intact</span>
                </div>
                <span className="tabular">{money(600)}</span>
              </label>
            </div>
          </div>

          <div className="checkout-section">
            <h2>03. Payment</h2>
            <div className="shipping-options">
              {PAYMENT_METHODS.map((m) => (
                <label key={m.id} className={'ship-opt' + (payment === m.id ? ' active' : '')}>
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === m.id}
                    onChange={() => setPayment(m.id)}
                  />
                  <div>
                    <strong>{m.id}</strong>
                    <span className="muted">{m.note}</span>
                  </div>
                  <span className="muted">{m.id === 'Cash on Delivery' ? 'Popular' : ''}</span>
                </label>
              ))}
            </div>
          </div>

          {formError && (
            <p className="error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="solid row">
            Place order · {money(grandTotal)} <Icon name="right" />
          </button>
        </form>

        <aside className="checkout-summary">
          <div className="row checkout-summary-head">
            <h2>Your bag</h2>
            <button type="button" className="underline" onClick={() => open('Bag')}>
              Edit bag
            </button>
          </div>
          {lines.map((line) => (
            <div className="line" key={line.key}>
              {line.p ? (
                <Flat p={line.p} />
              ) : (
                <Photo frame={line.frame} sizes="100px" className="flat-photo" />
              )}
              <div>
                {line.p ? (
                  <Link to={'/product/' + line.p.id}>{line.name}</Link>
                ) : (
                  <strong>{line.name}</strong>
                )}
                <p>
                  {line.basketName} · {line.ribbon} · Qty {line.qty}
                </p>
                <p>Delivery: {formatDeliveryDate(line.deliveryDate)}</p>
                {line.customItems && line.customItems.length > 0 && (
                  <p className="line-note">Includes: {line.customItems.join(', ')}</p>
                )}
                {(line.recipient || line.note) && (
                  <p className="line-note">
                    Note{line.recipient ? ` for ${line.recipient}` : ''}: “
                    {line.note || 'Handwritten card'}”
                  </p>
                )}
              </div>
              <span className="tabular">{money(line.qty * line.unitPrice)}</span>
            </div>
          ))}

          <div className="checkout-totals">
            <div className="row">
              <span className="muted">Subtotal</span>
              <span className="tabular">{money(total)}</span>
            </div>
            <div className="row">
              <span className="muted">Handwritten cotton note</span>
              <span>Included</span>
            </div>
            <div className="row">
              <span className="muted">Delivery</span>
              <span className="tabular">{shippingCost === 0 ? 'Free' : money(shippingCost)}</span>
            </div>
            <div className="row checkout-grand">
              <strong>Total</strong>
              <strong className="tabular">{money(grandTotal)}</strong>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
