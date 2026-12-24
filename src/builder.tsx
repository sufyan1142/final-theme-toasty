import { useEffect, useRef, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import {
  BASKET_TYPES,
  BUILDER_GOODS,
  FREE_SHIPPING_THRESHOLD,
  RIBBON_STYLES,
  basketTypeById,
  formatDeliveryDate,
  getEarliestDeliveryDate,
  money,
  pieces,
  product,
  type BasketTypeId,
  type BuilderGood,
  type RibbonStyle,
} from './collection'
import { Icon, Photo } from './ui'
import type { Store } from './main'

const GROUPS: Array<'All' | BuilderGood['group']> = [
  'All',
  'Stationery & Desk',
  'Chocolates & Treats',
  'Fragrance & Oud',
  'Skincare & Candles',
  'Dry Fruits & Snacks',
]

const CURATED_BUNDLES = pieces.filter((p) => !p.isAddon && !p.isStationery)

const QUICK_NOTES = [
  'Wishing you a calm, unhurried year ahead.',
  'A small thank you for everything you do.',
  'Thinking of you today—hope this brings a smile.',
]

type StepIndex = 1 | 2 | 3 | 4

export function Builder() {
  const { addCustom } = useOutletContext<Store>()
  const [params, setParams] = useSearchParams()
  const baseParam = params.get('base') || ''
  const initialBase = product(baseParam)

  const [step, setStep] = useState<StepIndex>(initialBase ? 2 : 1)
  const [baseBundleId, setBaseBundleId] = useState<string>(initialBase?.id || '')
  const [basketId, setBasketId] = useState<BasketTypeId>(
    initialBase ? initialBase.defaultBasket : 'none',
  )
  const [group, setGroup] = useState<'All' | BuilderGood['group']>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [showSelectedOnly, setShowSelectedOnly] = useState(false)
  const [selected, setSelected] = useState<Record<string, number>>(
    initialBase ? { ...initialBase.presetGoods } : {},
  )
  const [ribbon, setRibbon] = useState<RibbonStyle>('Crimson satin & tulle')
  const [cardHeading, setCardHeading] = useState(initialBase?.defaultCardHeading || 'For You')
  const [recipient, setRecipient] = useState('')
  const [sender, setSender] = useState('')
  const [note, setNote] = useState('')
  const [deliveryDate, setDeliveryDate] = useState(getEarliestDeliveryDate)
  const [error, setError] = useState('')

  const workspaceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const found = product(baseParam)
    if (found && found.id !== baseBundleId) {
      setBaseBundleId(found.id)
      setSelected({ ...found.presetGoods })
      setBasketId(found.defaultBasket)
      setCardHeading(found.defaultCardHeading)
      setStep(2)
      setError('')
    }
  }, [baseParam, baseBundleId])

  function goToStep(nextStep: StepIndex) {
    setError('')
    setStep(nextStep)
    workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function applyPreset(bundleId: string) {
    setError('')
    setShowSelectedOnly(false)
    if (!bundleId) {
      setBaseBundleId('')
      setSelected({})
      setBasketId('none')
      setCardHeading('For You')
      setParams({})
      return
    }
    const found = product(bundleId)
    if (!found) return
    setBaseBundleId(found.id)
    setSelected({ ...found.presetGoods })
    setBasketId(found.defaultBasket)
    setCardHeading(found.defaultCardHeading)
    setParams({ base: found.id })
  }

  const baseBundle = product(baseBundleId)
  const chosenBasket = basketTypeById(basketId)

  const chosenEntries = Object.entries(selected)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => ({ good: BUILDER_GOODS.find((g) => g.id === id)!, qty }))
    .filter((entry) => Boolean(entry.good))

  const itemCount = chosenEntries.reduce((sum, e) => sum + e.qty, 0)
  const goodsTotal = chosenEntries.reduce((sum, e) => sum + e.good.price * e.qty, 0)
  const basketCost = chosenBasket.builderPrice
  const totalPrice = basketCost + goodsTotal
  const maxItems = 12

  const selectedCountByGroup = (g: 'All' | BuilderGood['group']) => {
    if (g === 'All') return itemCount
    return chosenEntries
      .filter((e) => e.good.group === g)
      .reduce((sum, e) => sum + e.qty, 0)
  }

  const visibleGoods = BUILDER_GOODS.filter((g) => {
    if (group !== 'All' && g.group !== group) return false
    if (showSelectedOnly && !(selected[g.id] > 0)) return false
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase()
      const hay = `${g.name} ${g.group} ${g.note}`.toLowerCase()
      return hay.includes(q)
    }
    return true
  })

  function adjustGood(id: string, delta: number) {
    setError('')
    setSelected((prev) => {
      const current = prev[id] || 0
      if (delta > 0 && itemCount >= maxItems) return prev
      const next = Math.max(0, current + delta)
      if (next === 0) {
        const copy = { ...prev }
        delete copy[id]
        return copy
      }
      return { ...prev, [id]: next }
    })
  }

  function handleSelectBasket(id: BasketTypeId) {
    if (id !== 'none' && basketId === id) {
      setBasketId('none')
    } else {
      setBasketId(id)
    }
  }

  function handleAddCustom() {
    if (itemCount < 1) {
      setError('Pick at least 1 piece in Step 2 before adding to your bag.')
      setStep(2)
      return
    }
    const displayName = baseBundle
      ? `Custom ${baseBundle.name}`
      : basketId === 'none'
        ? 'Custom Hand-Wrapped Gift'
        : `Custom ${chosenBasket.name}`

    addCustom({
      title: displayName,
      basketName: basketId === 'none' ? 'No basket (Wrap only)' : chosenBasket.name,
      frame: baseBundle ? baseBundle.frame : chosenBasket.frame,
      price: totalPrice,
      items: chosenEntries.map((e) => (e.qty > 1 ? `${e.qty}× ${e.good.name}` : e.good.name)),
      ribbon,
      deliveryDate,
      recipient: recipient.trim(),
      sender: sender.trim(),
      note: note.trim() ? `${cardHeading}: ${note.trim()}` : '',
    })
  }

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice)

  const stepsMeta: Array<{
    index: StepIndex
    title: string
    summary: string
    done: boolean
  }> = [
    {
      index: 1,
      title: 'Start & basket',
      summary: basketId === 'none' ? 'Wrap only (optional)' : chosenBasket.name,
      done: step > 1,
    },
    {
      index: 2,
      title: 'Fill it up',
      summary:
        itemCount === 0
          ? 'Choose pieces'
          : `${itemCount} ${itemCount === 1 ? 'piece' : 'pieces'}`,
      done: itemCount > 0 && step > 2,
    },
    {
      index: 3,
      title: 'Wrap & note',
      summary: note.trim() || recipient.trim() ? `${ribbon.split(' ')[0]} · Note added` : ribbon,
      done: step > 3,
    },
    {
      index: 4,
      title: 'Review & add',
      summary: itemCount > 0 ? money(totalPrice) : 'Ready when you are',
      done: false,
    },
  ]

  const customDisplayName = baseBundle
    ? `Custom ${baseBundle.name}`
    : basketId === 'none'
      ? 'Custom Hand-Wrapped Gift'
      : `Custom ${chosenBasket.name}`

  return (
    <section className="builder-page">
      <div className="builder-head">
        <span className="eyebrow-note">Build a basket</span>
        <h1>Make it feel like them.</h1>
        <p>
          You know their favourite things, the way they take their tea, what makes them smile.
          Choose the pieces and we’ll bring them together.
        </p>
      </div>

      <div ref={workspaceRef} className="stepper-anchor" />

      <nav className="builder-progress" aria-label="Basket building steps">
        <ol className="progress-track">
          {stepsMeta.map((s) => {
            const isCurrent = step === s.index
            const isComplete = s.done && !isCurrent
            return (
              <li
                key={s.index}
                className={
                  'progress-step' +
                  (isCurrent ? ' current' : '') +
                  (isComplete ? ' done' : '')
                }
              >
                <button
                  type="button"
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => goToStep(s.index)}
                >
                  <span className="progress-badge" aria-hidden="true">
                    {isComplete ? <Icon name="check" stroke={2} /> : s.index}
                  </span>
                  <span className="progress-copy">
                    <strong>{s.title}</strong>
                    <span className="progress-summary">{s.summary}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="builder-layout">
        <div className="builder-stage">
          {step === 1 && (
            <div className="step-panel" aria-labelledby="step1-heading">
              <div className="builder-block">
                <div className="builder-step-head">
                  <div>
                    <span className="eyebrow-note">Step 1 of 4 · Starting point</span>
                    <h2 id="step1-heading">Start from scratch or tailor a set</h2>
                  </div>
                  {baseBundle && (
                    <button type="button" className="underline" onClick={() => applyPreset('')}>
                      Clear &amp; start empty
                    </button>
                  )}
                </div>

                <div className="preset-buttons" role="group" aria-label="Choose starting point">
                  <button
                    type="button"
                    className={'preset-btn preset-scratch' + (!baseBundleId ? ' active' : '')}
                    aria-pressed={!baseBundleId}
                    onClick={() => applyPreset('')}
                  >
                    <div className="preset-text">
                      <strong>Start from scratch</strong>
                      <span>Empty table · Pick every piece yourself</span>
                    </div>
                  </button>
                  {CURATED_BUNDLES.map((bundle) => {
                    const active = baseBundleId === bundle.id
                    const count = Object.values(bundle.presetGoods).reduce((a, b) => a + b, 0)
                    return (
                      <button
                        type="button"
                        key={bundle.id}
                        className={'preset-btn' + (active ? ' active' : '')}
                        aria-pressed={active}
                        onClick={() => applyPreset(bundle.id)}
                      >
                        <span className="preset-thumb">
                          <Photo frame={bundle.frame} sizes="84px" />
                        </span>
                        <div className="preset-text">
                          <strong>{bundle.name}</strong>
                          <span>
                            {count} pieces · {bundle.occasionLabel}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="builder-block">
                <div className="builder-step-head">
                  <div>
                    <span className="eyebrow-note">Optional packaging</span>
                    <h2>Where shall we tuck everything in?</h2>
                  </div>
                  <span className="muted">
                    {basketId === 'none'
                      ? 'Wrap only selected'
                      : 'Click active basket again to skip'}
                  </span>
                </div>

                <div className="vessel-grid vessel-grid-5">
                  {BASKET_TYPES.map((v) => {
                    const active = v.id === basketId
                    return (
                      <button
                        type="button"
                        key={v.id}
                        className={'vessel-card' + (active ? ' active' : '')}
                        aria-pressed={active}
                        onClick={() => handleSelectBasket(v.id)}
                      >
                        <div className="vessel-thumb">
                          <Photo frame={v.frame} sizes="(max-width:740px) 100vw, 18vw" />
                        </div>
                        <div className="vessel-meta">
                          <div className="row">
                            <strong>{v.name}</strong>
                            <span className="tabular">
                              {v.builderPrice === 0 ? 'PKR 0' : '+' + money(v.builderPrice)}
                            </span>
                          </div>
                          <span className="muted">{v.material}</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="step-footer-nav">
                <span className="muted">
                  {baseBundle
                    ? `Starting with ${baseBundle.name} (${itemCount} pieces loaded)`
                    : 'Next, pick the pieces you’d like wrapped inside.'}
                </span>
                <button type="button" className="arrow step-link-next" onClick={() => goToStep(2)}>
                  Next: Fill it up <Icon name="right" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-panel" aria-labelledby="step2-heading">
              <div className="builder-block">
                <div className="builder-step-head">
                  <div>
                    <span className="eyebrow-note">Step 2 of 4 · The goodies</span>
                    <h2 id="step2-heading">
                      {baseBundle
                        ? `Customize ${baseBundle.name}`
                        : 'Pick what made you think of them'}
                    </h2>
                  </div>
                  <div className="step-head-actions">
                    {baseBundle && (
                      <button
                        type="button"
                        className="underline"
                        onClick={() => applyPreset(baseBundle.id)}
                      >
                        Reset set
                      </button>
                    )}
                    {itemCount > 0 && (
                      <button
                        type="button"
                        className="underline"
                        onClick={() => {
                          setSelected({})
                          setShowSelectedOnly(false)
                        }}
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                </div>

                <div className="capacity-bar-wrap">
                  <div className="row">
                    <span>
                      <strong className="tabular">
                        {itemCount} of {maxItems}
                      </strong>{' '}
                      pieces chosen
                    </span>
                    <button
                      type="button"
                      className={'selected-filter-btn' + (showSelectedOnly ? ' active' : '')}
                      disabled={itemCount === 0 && !showSelectedOnly}
                      onClick={() => setShowSelectedOnly((v) => !v)}
                    >
                      {showSelectedOnly
                        ? 'Showing selected only'
                        : `View selected (${itemCount})`}
                    </button>
                  </div>
                  <div className="meter-track" aria-hidden="true">
                    <div
                      className="meter-fill"
                      style={{ width: Math.min(100, (itemCount / maxItems) * 100) + '%' }}
                    />
                  </div>
                </div>

                <div className="builder-toolbar">
                  <div className="builder-search">
                    <Icon name="search" />
                    <input
                      type="search"
                      aria-label="Search pieces to add"
                      placeholder="Search chocolates, notebooks, mug, oud, honey…"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setSearchTerm('')}
                      >
                        <Icon name="close" />
                      </button>
                    )}
                  </div>

                  <div className="segment-bar" role="tablist" aria-label="Filter items by category">
                    {GROUPS.map((g) => {
                      const countInGroup = selectedCountByGroup(g)
                      return (
                        <button
                          type="button"
                          key={g}
                          role="tab"
                          aria-selected={group === g}
                          className={group === g ? 'active' : undefined}
                          onClick={() => {
                            setGroup(g)
                            setShowSelectedOnly(false)
                          }}
                        >
                          <span>{g}</span>
                          {countInGroup > 0 && (
                            <span className="tab-count tabular">{countInGroup}</span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="goods-list">
                  {visibleGoods.length === 0 ? (
                    <div className="empty-filter">
                      <p>
                        No pieces match that filter.{' '}
                        <button
                          type="button"
                          className="underline"
                          onClick={() => {
                            setGroup('All')
                            setSearchTerm('')
                            setShowSelectedOnly(false)
                          }}
                        >
                          Show all pieces
                        </button>
                      </p>
                    </div>
                  ) : (
                    visibleGoods.map((g) => {
                      const qty = selected[g.id] || 0
                      return (
                        <div key={g.id} className={'good-row' + (qty > 0 ? ' selected' : '')}>
                          <div className="good-info">
                            <strong>{g.name}</strong>
                            <p className="muted">
                              {g.group} · {g.note}
                            </p>
                          </div>
                          <div className="good-controls">
                            <span className="tabular good-price">{money(g.price)}</span>
                            {qty === 0 ? (
                              <button
                                type="button"
                                className="good-add"
                                disabled={itemCount >= maxItems}
                                onClick={() => adjustGood(g.id, 1)}
                              >
                                Add <Icon name="plus" />
                              </button>
                            ) : (
                              <div className="stepper compact">
                                <button
                                  type="button"
                                  aria-label={'Remove one ' + g.name}
                                  onClick={() => adjustGood(g.id, -1)}
                                >
                                  <Icon name="minus" />
                                </button>
                                <span className="tabular">{qty}</span>
                                <button
                                  type="button"
                                  aria-label={'Add another ' + g.name}
                                  disabled={itemCount >= maxItems}
                                  onClick={() => adjustGood(g.id, 1)}
                                >
                                  <Icon name="plus" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>

              <div className="step-footer-nav">
                <button type="button" className="arrow step-link-back" onClick={() => goToStep(1)}>
                  <Icon name="left" /> Back to start &amp; basket
                </button>
                <button
                  type="button"
                  className="arrow step-link-next"
                  onClick={() => {
                    if (itemCount < 1) {
                      setError('Pick at least 1 piece to continue.')
                      return
                    }
                    goToStep(3)
                  }}
                >
                  Next: Wrap &amp; note <Icon name="right" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="step-panel" aria-labelledby="step3-heading">
              <div className="builder-block">
                <div className="builder-step-head">
                  <div>
                    <span className="eyebrow-note">Step 3 of 4 · Wrapping &amp; your words</span>
                    <h2 id="step3-heading">Now, the part that’s all you</h2>
                  </div>
                  <span className="muted">Don’t worry about perfect words, honest ones are best</span>
                </div>

                <div className="option-label">Choose a ribbon</div>
                <p className="muted" style={{ fontSize: '0.86rem', marginTop: '0.25rem' }}>
                  Crimson for celebration, champagne for soft moments, espresso for a quiet finish,
                  or none at all.
                </p>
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

                <div className="gift-form-grid">
                  <label className="field">
                    <span>Card heading</span>
                    <select value={cardHeading} onChange={(e) => setCardHeading(e.target.value)}>
                      <option value="For You">For You</option>
                      <option value="For quiet mornings">For quiet mornings</option>
                      <option value="With Appreciation">With Appreciation</option>
                      <option value="Happy Birthday">Happy Birthday</option>
                      <option value="Congratulations & Best Wishes">
                        Congratulations &amp; Best Wishes
                      </option>
                      <option value="Welcome, little one">Welcome, little one</option>
                      <option value="With Warmest Wishes">With Warmest Wishes</option>
                    </select>
                  </label>
                  <label className="field">
                    <span>Is there a special day?</span>
                    <input
                      type="date"
                      min={getEarliestDeliveryDate()}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>Who is it for?</span>
                    <input
                      type="text"
                      placeholder="e.g. Ayesha"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                    />
                  </label>
                  <label className="field">
                    <span>From (optional)</span>
                    <input
                      type="text"
                      placeholder="e.g. With warmth, Sana"
                      value={sender}
                      onChange={(e) => setSender(e.target.value)}
                    />
                  </label>
                  <label className="field field-full">
                    <span>
                      What would you say if you were handing it over yourself? ({220 - note.length}{' '}
                      characters left)
                    </span>
                    <textarea
                      rows={3}
                      maxLength={220}
                      placeholder="Write from the heart. A line or two is plenty…"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                </div>

                <div className="quick-note-suggestions">
                  <span className="muted">Need a gentle starting line?</span>
                  <div className="quick-note-list">
                    {QUICK_NOTES.map((line) => (
                      <button
                        key={line}
                        type="button"
                        className="quick-note-btn"
                        onClick={() => setNote(line)}
                      >
                        “{line}”
                      </button>
                    ))}
                  </div>
                </div>

                {(recipient || note || sender) && (
                  <div className="card-preview" style={{ marginTop: '1.25rem' }}>
                    <span className="card-preview-label">{cardHeading} · Handwritten card preview</span>
                    {recipient && <p className="card-to">Dear {recipient},</p>}
                    {note && <p className="card-msg">“{note}”</p>}
                    {sender && <p className="card-from">— {sender}</p>}
                  </div>
                )}
              </div>

              <div className="step-footer-nav">
                <button type="button" className="arrow step-link-back" onClick={() => goToStep(2)}>
                  <Icon name="left" /> Back to pieces
                </button>
                <button type="button" className="arrow step-link-next" onClick={() => goToStep(4)}>
                  Next: Review &amp; add <Icon name="right" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="step-panel" aria-labelledby="step4-heading">
              <div className="builder-block">
                <div className="builder-step-head">
                  <div>
                    <span className="eyebrow-note">Step 4 of 4 · One last look</span>
                    <h2 id="step4-heading">Picture them opening it</h2>
                  </div>
                  <span className="muted">You can change anything before it goes in your bag</span>
                </div>

                <div className="review-sections">
                  <div className="review-card">
                    <div className="row">
                      <strong>Basket &amp; wrapping</strong>
                      <button type="button" className="underline" onClick={() => goToStep(1)}>
                        Change
                      </button>
                    </div>
                    <p className="muted">
                      {basketId === 'none'
                        ? 'No basket (Wrap only — tissue, tulle & ribbon)'
                        : `${chosenBasket.name} · ${chosenBasket.material}`}
                    </p>
                    <p className="muted">
                      Ribbon: {ribbon} · Arrives {formatDeliveryDate(deliveryDate)}
                    </p>
                  </div>

                  <div className="review-card">
                    <div className="row">
                      <strong>
                        Inside your gift ({itemCount} {itemCount === 1 ? 'piece' : 'pieces'})
                      </strong>
                      <button type="button" className="underline" onClick={() => goToStep(2)}>
                        Add more pieces
                      </button>
                    </div>
                    {chosenEntries.length === 0 ? (
                      <p className="muted">No pieces selected yet.</p>
                    ) : (
                      <ul className="review-items-list">
                        {chosenEntries.map(({ good, qty }) => (
                          <li key={good.id} className="review-item-row">
                            <div>
                              <span>{good.name}</span>
                              <small className="muted">{good.note}</small>
                            </div>
                            <div className="review-item-right">
                              <div className="stepper compact">
                                <button
                                  type="button"
                                  aria-label={'Remove one ' + good.name}
                                  onClick={() => adjustGood(good.id, -1)}
                                >
                                  <Icon name="minus" />
                                </button>
                                <span className="tabular">{qty}</span>
                                <button
                                  type="button"
                                  aria-label={'Add another ' + good.name}
                                  disabled={itemCount >= maxItems}
                                  onClick={() => adjustGood(good.id, 1)}
                                >
                                  <Icon name="plus" />
                                </button>
                              </div>
                              <span className="tabular">{money(good.price * qty)}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="review-card">
                    <div className="row">
                      <strong>Handwritten note</strong>
                      <button type="button" className="underline" onClick={() => goToStep(3)}>
                        Edit note
                      </button>
                    </div>
                    {recipient || note ? (
                      <div className="card-preview compact" style={{ marginTop: '0.6rem' }}>
                        <span className="card-preview-label">{cardHeading}</span>
                        {recipient && <p className="card-to">Dear {recipient},</p>}
                        {note && <p className="card-msg">“{note}”</p>}
                        {sender && <p className="card-from">— {sender}</p>}
                      </div>
                    ) : (
                      <p className="muted">
                        No personal message added—we’ll include a clean “{cardHeading}” card.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="step-footer-nav">
                <button type="button" className="arrow step-link-back" onClick={() => goToStep(3)}>
                  <Icon name="left" /> Back to wrap &amp; note
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="builder-summary" aria-label="Live custom gift summary">
          <div className="summary-photo">
            <Photo
              frame={baseBundle ? baseBundle.frame : chosenBasket.frame}
              sizes="(max-width:1000px) 100vw, 32vw"
            />
          </div>
          <div className="summary-body">
            <div className="row">
              <strong className="summary-title">{customDisplayName}</strong>
              <span className="tabular summary-total">{money(totalPrice)}</span>
            </div>
            <p className="muted summary-meta">
              {basketId === 'none' ? 'Wrap only (no basket)' : chosenBasket.name} · {ribbon}
            </p>

            <div className="summary-items">
              <div className="summary-line">
                <span>
                  {basketId === 'none' ? 'Tissue & ribbon wrap only' : chosenBasket.name}
                </span>
                <span className="tabular">
                  {basketCost === 0 ? 'PKR 0' : money(basketCost)}
                </span>
              </div>
              {chosenEntries.length === 0 ? (
                <p className="muted summary-empty-hint">
                  Your basket is waiting for its first little joy.
                </p>
              ) : (
                chosenEntries.map(({ good, qty }) => (
                  <div key={good.id} className="summary-line summary-editable-line">
                    <span className="summary-item-name">{good.name}</span>
                    <div className="summary-item-controls">
                      <button
                        type="button"
                        className="mini-step"
                        aria-label={'Decrease ' + good.name}
                        onClick={() => adjustGood(good.id, -1)}
                      >
                        −
                      </button>
                      <span className="tabular">{qty}</span>
                      <button
                        type="button"
                        className="mini-step"
                        aria-label={'Increase ' + good.name}
                        disabled={itemCount >= maxItems}
                        onClick={() => adjustGood(good.id, 1)}
                      >
                        +
                      </button>
                      <span className="tabular summary-item-price">
                        {money(good.price * qty)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="shipping-meter">
              {remainingForFreeShipping > 0 ? (
                <span>Add {money(remainingForFreeShipping)} more for free delivery</span>
              ) : (
                <span>Free delivery across Pakistan unlocked</span>
              )}
              <div className="meter-track" aria-hidden="true">
                <div
                  className="meter-fill"
                  style={{
                    width: Math.min(100, (totalPrice / FREE_SHIPPING_THRESHOLD) * 100) + '%',
                  }}
                />
              </div>
            </div>

            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}

            {step < 4 ? (
              <>
                <button
                  type="button"
                  className="solid row"
                  onClick={() => {
                    if (step === 2 && itemCount < 1) {
                      setError('Pick at least 1 piece before moving on.')
                      return
                    }
                    goToStep((step + 1) as StepIndex)
                  }}
                >
                  <span>
                    {step === 1
                      ? 'Continue to fill it up'
                      : step === 2
                        ? 'Continue to wrap & note'
                        : 'Picture them opening it'}
                  </span>
                  <Icon name="right" />
                </button>
                {itemCount > 0 && (
                  <button
                    type="button"
                    className="underline summary-step-link"
                    onClick={handleAddCustom}
                  >
                    Add this to my bag ({money(totalPrice)})
                  </button>
                )}
              </>
            ) : (
              <button
                type="button"
                className="solid row"
                disabled={itemCount < 1}
                onClick={handleAddCustom}
              >
                Add it with love · {money(totalPrice)} <Icon name="plus" />
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}
