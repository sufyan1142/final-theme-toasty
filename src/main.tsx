import { StrictMode, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  Link,
  Outlet,
  RouterProvider,
  ScrollRestoration,
  useLocation,
} from 'react-router-dom'
import { Home, Lookbook } from './editorial'
import { Builder } from './builder'
import { Checkout, Missing, ProductPage, Shop } from './store'
import {
  BASKET_TYPES,
  BRAND_MARK_SRC,
  COLLECTION_INTROS,
  FREE_SHIPPING_THRESHOLD,
  categories,
  categoryPath,
  formatDeliveryDate,
  money,
  product,
  searchPieces,
  type Frame,
  type Product,
  type RibbonStyle,
} from './collection'
import { Flat, Icon, Photo, Wordmark } from './ui'
import './styles.css'
import './editorial.css'
import { useStorefrontMotion, useDrawerMotion } from './motion'
import { About } from './about'

type Panel =
  | 'Search'
  | 'Bag'
  | 'Menu'
  | 'Shop'
  | 'Dress your gift'
  | 'Where’s my parcel?'
  | 'Delivery & payment'
  | 'Returns & exchanges'
  | 'Privacy & terms'

export type AddOptions = {
  basketName: string
  unitPrice: number
  ribbon: string
  deliveryDate: string
  recipient: string
  sender: string
  note: string
}

export type CustomBasketPayload = {
  title: string
  basketName: string
  frame: Frame
  price: number
  items: string[]
  ribbon: RibbonStyle
  deliveryDate: string
  recipient: string
  sender: string
  note: string
}

type StoredBagItem = {
  key: string
  productId?: string
  name: string
  frame: Frame
  basketName: string
  unitPrice: number
  qty: number
  ribbon: string
  deliveryDate: string
  recipient: string
  sender: string
  note: string
  customItems?: string[]
}

export type BagLine = StoredBagItem & {
  p?: Product
}

export type Store = {
  open: (name: Panel) => void
  add: (p: Product, options: AddOptions) => void
  addCustom: (payload: CustomBasketPayload) => void
  clearBag: () => void
  lines: BagLine[]
  total: number
}

const bagKey = 'toastykeeps.bag.v1'

function getBag(): StoredBagItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(bagKey) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter((i: StoredBagItem) => {
      if (!i || typeof i.key !== 'string' || !Number.isSafeInteger(i.qty) || i.qty <= 0) {
        return false
      }
      if (i.productId) return Boolean(product(i.productId))
      return Array.isArray(i.customItems) && i.customItems.length > 0 && i.unitPrice > 0
    })
  } catch {
    return []
  }
}

function App() {
  const [panel, open] = useState<Panel | null>(null)
  const [bag, setBag] = useState<StoredBagItem[]>(getBag)
  const [storageError, setError] = useState(false)

  const lines: BagLine[] = bag.map((i) => ({
    ...i,
    p: i.productId ? product(i.productId) : undefined,
  }))
  const total = lines.reduce((n, i) => n + i.qty * i.unitPrice, 0)
  const count = lines.reduce((n, i) => n + i.qty, 0)
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - total)

  const location = useLocation()
  useStorefrontMotion(location.pathname)
  const main = useRef<HTMLElement>(null)
  const key = useRef(location.key)

  useLayoutEffect(() => {
    const path = location.pathname
    const id = path.split('/').at(-1)
    const item = path.startsWith('/product/') ? product(id) : undefined
    const matchedCat = categories.find((c) => categoryPath(c) === path)

    let pageTitle = 'Toasty Keeps: Gift Baskets and Stationery in Pakistan'
    let description =
      'Hand-wrapped gift baskets and stationery with handwritten notes. Cash on Delivery available.'

    if (item) {
      pageTitle = `${item.name}, Toasty Keeps`
      description = item.openingLine
    } else if (matchedCat && COLLECTION_INTROS[matchedCat]) {
      pageTitle = COLLECTION_INTROS[matchedCat].seoTitle
      description = COLLECTION_INTROS[matchedCat].seoDesc
    } else if (path === '/build') {
      pageTitle = 'Build a Basket, Toasty Keeps'
      description =
        'You know them best. Pick the pieces and we’ll wrap them by hand with a ribbon and handwritten note.'
    } else if (path === '/journal' || path === '/lookbook') {
      pageTitle = 'Journal & Wrapping Table, Toasty Keeps'
      description =
        'How to write a note they’ll keep, wrapping details and our seasonal gifting calendar in Pakistan.'
    } else if (path === '/about') {
      pageTitle = 'A Little About Us & FAQ, Toasty Keeps'
      description =
        'Toasty Keeps gathers useful, lovely things, wraps them by hand and adds your words. Delivered across Pakistan.'
    } else if (path === '/checkout') {
      pageTitle = 'Checkout, Toasty Keeps'
      description = 'Cash on Delivery, JazzCash, Easypaisa or Raast across Pakistan.'
    }

    document.title = pageTitle
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)

    if (key.current !== location.key) {
      open(null)
      main.current?.focus({ preventScroll: true })
      key.current = location.key
    }
  }, [location])

  useEffect(() => {
    try {
      localStorage.setItem(bagKey, JSON.stringify(bag))
    } catch {
      setError(true)
    }
  }, [bag])

  function add(p: Product, options: AddOptions) {
    const lineKey = [
      p.id,
      options.basketName,
      options.ribbon,
      options.deliveryDate,
      options.recipient,
      options.note,
    ].join('|')
    const index = bag.findIndex((i) => i.key === lineKey)
    if (index < 0) {
      setBag([
        ...bag,
        {
          key: lineKey,
          productId: p.id,
          name: p.name,
          frame: p.frame,
          basketName: options.basketName,
          unitPrice: options.unitPrice,
          qty: 1,
          ribbon: options.ribbon,
          deliveryDate: options.deliveryDate,
          recipient: options.recipient,
          sender: options.sender,
          note: options.note,
        },
      ])
    } else {
      change(index, bag[index].qty + 1)
    }
    open('Bag')
  }

  function addCustom(payload: CustomBasketPayload) {
    const lineKey = 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6)
    setBag([
      ...bag,
      {
        key: lineKey,
        name: payload.title,
        frame: payload.frame,
        basketName: payload.basketName,
        unitPrice: payload.price,
        qty: 1,
        ribbon: payload.ribbon,
        deliveryDate: payload.deliveryDate,
        recipient: payload.recipient,
        sender: payload.sender,
        note: payload.note,
        customItems: payload.items,
      },
    ])
    open('Bag')
  }

  function change(index: number, qty: number) {
    setBag(bag.map((item, i) => (i === index ? { ...item, qty } : item)).filter((i) => i.qty > 0))
  }

  function clearBag() {
    setBag([])
  }

  return (
    <>
      <a className="skip" href="#main">
        Jump to main content
      </a>

      <div className="announcement wide" role="region" aria-label="Delivery and payment notice">
        <span>Free delivery over PKR 6,000 · Cash on Delivery available</span>
      </div>

      <header>
        <Link to="/" className="mark" aria-label="Toasty Keeps home">
          <img src={BRAND_MARK_SRC} alt="" width="38" height="38" />
          <span className="brand-label">Toasty Keeps</span>
        </Link>
        <button type="button" className="mobile" onClick={() => open('Menu')}>
          <Icon name="menu" />
          Menu
        </button>
        <nav aria-label="Primary">
          <Link to="/shop/ready-made-sets">Ready-made sets</Link>
          <Link to="/build">Build a basket</Link>
          <Link to="/shop/stationery">Stationery</Link>
          <Link to="/journal">Journal</Link>
          <Link to="/about">About</Link>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="search"
            onClick={() => open('Search')}
            aria-label="Search gifts and stationery"
          >
            <Icon name="search" />
            <span>Search</span>
          </button>
          <button type="button" className="bag" onClick={() => open('Bag')}>
            Bag ({count})
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1} ref={main}>
        <div key={location.pathname} className="page">
          <Outlet context={{ open, add, addCustom, clearBag, lines, total } satisfies Store} />
        </div>
      </main>

      <footer>
        <div className="foot-top">
          <Link to="/" aria-label="Toasty Keeps home" className="foot-mark-col">
            <Wordmark />
            <span className="muted foot-tagline">Wrapped in warmth, folded for keeping.</span>
          </Link>
          <div>
            <span className="foot-col-title">Shop</span>
            {categories.map((c) => (
              <Link key={c} to={categoryPath(c)}>
                {c}
              </Link>
            ))}
            <Link to="/build">Build a basket</Link>
          </div>
          <div>
            <span className="foot-col-title">Our table</span>
            <Link to="/journal">Journal &amp; notes</Link>
            <Link to="/about">A little about us</Link>
            <Link to="/about#faq">FAQ</Link>
            <Link to="/about#corporate">Bulk &amp; office orders</Link>
          </div>
          <div>
            <span className="foot-col-title">Helpful details</span>
            <button type="button" onClick={() => open('Where’s my parcel?')}>
              Track an order
            </button>
            <button type="button" onClick={() => open('Dress your gift')}>
              Basket &amp; wrap guide
            </button>
            <button type="button" onClick={() => open('Delivery & payment')}>
              Delivery &amp; payment
            </button>
            <button type="button" onClick={() => open('Returns & exchanges')}>
              Returns &amp; exchanges
            </button>
            <button type="button" onClick={() => open('Privacy & terms')}>
              Privacy &amp; terms
            </button>
          </div>
        </div>
        <div className="row foot-bottom">
          <span>Toasty Keeps · Gift baskets &amp; paper goods, packed by hand in Pakistan</span>
          <span>Cash on Delivery · JazzCash · Easypaisa · Raast</span>
        </div>
      </footer>

      {panel && (
        <Drawer
          key={panel}
          title={panel}
          placement={panel === 'Shop' ? 'top' : 'right'}
          close={() => open(null)}
        >
          {panel === 'Search' ? (
            <Search />
          ) : panel === 'Where’s my parcel?' ? (
            <OrderLookup />
          ) : panel === 'Bag' ? (
            <>
              {storageError && (
                <p role="alert">Browser storage is blocked. Your bag will clear on page reload.</p>
              )}
              {lines.length === 0 ? (
                <div className="bag-empty">
                  <p className="bag-empty-lead">
                    Your bag is empty for now. Who’s on your mind today?
                  </p>
                  <Link to="/shop/ready-made-sets" className="solid row">
                    Show me ready-made sets <Icon name="right" />
                  </Link>
                  <Link to="/build" className="arrow">
                    Make their day <Icon name="upRight" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="shipping-meter bag-meter">
                    {remainingForFreeShipping > 0 ? (
                      <span>
                        Add {money(remainingForFreeShipping)} more for free delivery across Pakistan
                      </span>
                    ) : (
                      <span>Free delivery across Pakistan unlocked</span>
                    )}
                    <div className="meter-track" aria-hidden="true">
                      <div
                        className="meter-fill"
                        style={{
                          width: Math.min(100, (total / FREE_SHIPPING_THRESHOLD) * 100) + '%',
                        }}
                      />
                    </div>
                  </div>
                  <div className="bag-lines">
                    {lines.map((line, i) => (
                      <div className="line" key={line.key}>
                        {line.p ? (
                          <Link to={'/product/' + line.p.id}>
                            <Flat p={line.p} />
                          </Link>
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
                            {line.basketName} · {line.ribbon}
                          </p>
                          <p>Arrives {formatDeliveryDate(line.deliveryDate)}</p>
                          {line.customItems && (
                            <p className="line-note">{line.customItems.join(', ')}</p>
                          )}
                          {(line.recipient || line.note) && (
                            <p className="line-note">
                              Note{line.recipient ? ` for ${line.recipient}` : ''}: “
                              {line.note || 'Handwritten card'}”
                            </p>
                          )}
                          <div className="stepper">
                            <button
                              type="button"
                              aria-label={'Decrease ' + line.name + ' quantity'}
                              disabled={line.qty === 1}
                              onClick={() => change(i, line.qty - 1)}
                            >
                              <Icon name="minus" />
                            </button>
                            <span aria-live="polite" className="tabular">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              aria-label={'Increase ' + line.name + ' quantity'}
                              onClick={() => change(i, line.qty + 1)}
                            >
                              <Icon name="plus" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <span className="tabular">{money(line.qty * line.unitPrice)}</span>
                          <button
                            type="button"
                            className="underline"
                            onClick={() => change(i, 0)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="subtotal">
                    <div className="row" aria-live="polite">
                      Subtotal <span className="tabular">{money(total)}</span>
                    </div>
                    <Link className="solid row" to="/checkout">
                      Continue to checkout <Icon name="right" />
                    </Link>
                    <button type="button" className="underline" onClick={() => open(null)}>
                      Keep browsing
                    </button>
                  </div>
                </>
              )}
            </>
          ) : panel === 'Shop' || panel === 'Menu' ? (
            <nav className="menu" aria-label="Browse">
              {categories.map((c) => (
                <Link key={c} className="row" to={categoryPath(c)}>
                  {c}
                  <Icon name="upRight" />
                </Link>
              ))}
              {panel === 'Menu' && (
                <>
                  <Link to="/build">Build a basket</Link>
                  <Link to="/journal">Journal</Link>
                  <Link to="/about">A little about us &amp; FAQ</Link>
                </>
              )}
            </nav>
          ) : panel === 'Dress your gift' ? (
            <div className="information">
              <p>Not sure which to pick? Think about how they’ll open it.</p>
              <table>
                <thead>
                  <tr>
                    <th>Choice</th>
                    <th>Best for</th>
                    <th>Builder</th>
                  </tr>
                </thead>
                <tbody>
                  {BASKET_TYPES.map((b) => (
                    <tr key={b.id}>
                      <th>{b.name}</th>
                      <td>{b.material}</td>
                      <td>{b.builderPrice === 0 ? 'PKR 0' : money(b.builderPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>
                <strong>Ribbons:</strong> Crimson for celebration, champagne for soft moments,
                espresso for a quiet, smart finish, or none at all.
              </p>
            </div>
          ) : panel === 'Returns & exchanges' ? (
            <div className="information">
              <p>
                We want your gift to arrive just right. If something is damaged or missing, send us
                photos within 48 hours and we’ll replace it or refund you.
              </p>
              <p>
                Because food, candles and personalised handwritten cards are packed fresh to order,
                they can’t be returned unless they arrive damaged or incorrect. To start, message us
                with your order number.
              </p>
            </div>
          ) : panel === 'Privacy & terms' ? (
            <div className="information">
              <p>
                <strong>Privacy:</strong> We collect your name, phone, address, email and order
                details so we can deliver your gifts and answer you. We share them only with the
                services that deliver orders, take payments and run our store. We don’t sell them.
                To see or delete your details, write to hello@toastykeeps.pk.
              </p>
              <p>
                <strong>Terms:</strong> By ordering you agree to the prices shown at checkout and
                our delivery and returns pages. Items may vary slightly in colour or packaging. If
                something is unavailable, we’ll ask you before swapping it.
              </p>
            </div>
          ) : (
            <div className="information">
              <p>
                We send parcels across Pakistan, and delivery is free over{' '}
                {money(FREE_SHIPPING_THRESHOLD)}. Below that, standard courier costs PKR 350 (same-day
                local hand delivery is PKR 600).
              </p>
              <p>
                Packing takes 1 working day. Delivery then takes 1–2 working days in Lahore, Karachi
                and Islamabad, and 2–4 working days across Pakistan.
              </p>
              <p>Pay with Cash on Delivery, JazzCash, Easypaisa or Raast.</p>
            </div>
          )}
        </Drawer>
      )}
      <ScrollRestoration />
    </>
  )
}

function Drawer({
  title,
  placement = 'right',
  close,
  children,
}: {
  title: string
  placement?: 'right' | 'top'
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector('input')?.focus()
    return () => dialog.close()
  }, [])
  useDrawerMotion(ref, placement)
  return (
    <dialog
      ref={ref}
      className={placement === 'top' ? 'drawer-top' : undefined}
      aria-labelledby="drawer-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="drawer">
        <div className="row drawer-title">
          <h2 id="drawer-title">{title}</h2>
          <button type="button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

function OrderLookup() {
  const [orderNum, setOrderNum] = useState('')
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState<{
    found: boolean
    order?: { orderId: string; recipient: string; address: string; status: string; total: number }
  } | null>(null)

  function handleLookup(e: React.FormEvent) {
    e.preventDefault()
    const clean = orderNum.trim().toUpperCase().replace(/^#/, '')
    try {
      const saved = JSON.parse(localStorage.getItem('toastykeeps.orders.v1') || '[]')
      const match = Array.isArray(saved)
        ? saved.find((o: { orderId?: string }) => o.orderId?.toUpperCase() === clean)
        : undefined
      setResult(match ? { found: true, order: match } : { found: false })
    } catch {
      setResult({ found: false })
    }
  }

  return (
    <div className="information">
      <p>
        We know waiting is the hardest part. Enter your order number and phone number to see where
        it is.
      </p>
      <form onSubmit={handleLookup} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label className="field">
          <span>Order number</span>
          <input
            type="text"
            required
            placeholder="e.g. TK-4821"
            value={orderNum}
            onChange={(e) => setOrderNum(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            type="tel"
            placeholder="03XX-XXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <button type="submit" className="solid row">
          Find my order <Icon name="right" />
        </button>
      </form>
      {result &&
        (result.found && result.order ? (
          <div className="review-card" style={{ marginTop: '1.2rem' }}>
            <strong>Order #{result.order.orderId}</strong>
            <p className="muted">{result.order.status}</p>
            <p className="muted">
              For {result.order.recipient} · {result.order.address} · {money(result.order.total)}
            </p>
          </div>
        ) : (
          <p className="muted" style={{ marginTop: '1.2rem' }}>
            Hmm, we couldn’t find that one. Check the number, or message us and we’ll look for you.
          </p>
        ))}
    </div>
  )
}

function Search() {
  const [query, set] = useState('')
  const matches = searchPieces(query)
  return (
    <>
      <input
        type="search"
        placeholder="What would make them smile?"
        aria-label="Search gifts and stationery"
        value={query}
        onChange={(e) => set(e.target.value)}
      />
      <p role="status">
        {!query
          ? 'Ready-made sets, stationery & little extras'
          : matches.length
            ? matches.length + (matches.length === 1 ? ' match' : ' matches')
            : 'We couldn’t find that one. Try “notebook”, “candle” or “chocolate”.'}
      </p>
      {matches.map((p) => (
        <Link className="line result" key={p.id} to={'/product/' + p.id}>
          <Flat p={p} />
          <div>
            {p.name}
            <p>
              {p.occasionLabel} · {p.tagline}
            </p>
          </div>
          <span className="tabular">{money(p.price)}</span>
        </Link>
      ))}
    </>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'shop/:category?', element: <Shop /> },
      { path: 'product/:id', element: <ProductPage /> },
      { path: 'build', element: <Builder /> },
      { path: 'journal', element: <Lookbook /> },
      { path: 'lookbook', element: <Lookbook /> },
      { path: 'about', element: <About /> },
      { path: 'checkout', element: <Checkout /> },
      { path: '*', element: <Missing /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
