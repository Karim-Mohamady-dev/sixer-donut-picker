import { useEffect, useMemo, useState } from 'react'
import {
  Basket,
  CheckCircle,
  CookingPot,
  DiceFive,
  Gift,
  MagnifyingGlass,
  Minus,
  Plus,
  ShoppingCart,
  Sparkle,
  Trash,
  Truck,
  X,
} from '@phosphor-icons/react'
import { detectLang, dicts, useDict, type Lang } from './i18n.ts'

/* ---------------------------------- data --------------------------------- */

type Topping = 'sprinkles' | 'drizzle' | 'bacon' | 'crumbs' | 'salt' | 'zest'
type TagKey = 'tagBestseller' | 'tagClassic' | 'tagFanFav' | 'tagNew' | 'tagVegan'

type Flavor = {
  id: string
  glaze: string
  dough: string
  sprinkles: string[]
  topping: Topping
  drizzleColor: string
  tag: TagKey
}

const FLAVORS: Flavor[] = [
  { id: 'strawberry', glaze: '#ff7aa2', dough: '#f2b25c', sprinkles: ['#fff', '#ffd93d', '#7ec8ff', '#b388ff'], topping: 'sprinkles', drizzleColor: '#fff', tag: 'tagBestseller' },
  { id: 'chocolate', glaze: '#6b3f26', dough: '#f2b25c', sprinkles: ['#ffd93d', '#fff'], topping: 'drizzle', drizzleColor: '#ffd93d', tag: 'tagClassic' },
  { id: 'maple-bacon', glaze: '#d9a05b', dough: '#e8a94f', sprinkles: [], topping: 'bacon', drizzleColor: '#fff', tag: 'tagFanFav' },
  { id: 'matcha', glaze: '#8fbf6f', dough: '#f2b25c', sprinkles: ['#fff'], topping: 'drizzle', drizzleColor: '#ffffff', tag: 'tagVegan' },
  { id: 'blueberry', glaze: '#8b7fd4', dough: '#f2b25c', sprinkles: ['#ffd93d', '#fff'], topping: 'crumbs', drizzleColor: '#fff', tag: 'tagNew' },
  { id: 'caramel', glaze: '#d9a441', dough: '#f2b25c', sprinkles: [], topping: 'salt', drizzleColor: '#8a5a1e', tag: 'tagFanFav' },
  { id: 'vanilla', glaze: '#fff3e0', dough: '#f2b25c', sprinkles: ['#ff5d8f', '#ffd93d', '#4ecdc4', '#7ec8ff', '#b388ff'], topping: 'sprinkles', drizzleColor: '#fff', tag: 'tagClassic' },
  { id: 'lemon', glaze: '#f7d154', dough: '#f2b25c', sprinkles: ['#fff'], topping: 'zest', drizzleColor: '#fff', tag: 'tagNew' },
  { id: 'cookies', glaze: '#f5efe6', dough: '#8a5a33', sprinkles: [], topping: 'crumbs', drizzleColor: '#6b3f26', tag: 'tagBestseller' },
  { id: 'raspberry', glaze: '#e0527a', dough: '#f2b25c', sprinkles: ['#fff', '#ffd93d'], topping: 'crumbs', drizzleColor: '#fff', tag: 'tagFanFav' },
]

const BOX_PRICE = 10.75
const SINGLE_PRICE = 2.5
const CART_KEY = 'sixer-cart'
const EMPTY_BOX: (string | null)[] = [null, null, null, null, null, null]

type CartItem =
  | { kind: 'box'; id: string; flavors: string[]; qty: number }
  | { kind: 'single'; id: string; flavorId: string; qty: number }

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function money(n: number): string {
  return `$${n.toFixed(2)}`
}

/* ------------------------------- donut SVG ------------------------------- */

const SPRINKLES: { x: number; y: number; r: number }[] = [
  { x: -28, y: -12, r: 20 }, { x: -8, y: -28, r: 70 }, { x: 14, y: -22, r: 110 },
  { x: 28, y: -6, r: 40 }, { x: -30, y: 8, r: 110 }, { x: -12, y: 4, r: 10 },
  { x: 8, y: 10, r: 80 }, { x: 26, y: 14, r: 130 }, { x: -22, y: 24, r: 60 },
  { x: 0, y: 26, r: 140 }, { x: 18, y: 28, r: 20 }, { x: -6, y: -14, r: 45 },
]

const DRIPS = [0, 60, 120, 180, 240, 300]

function DonutSvg({ flavor, size = 120, hole = '#fff7ec' }: { flavor: Flavor; size?: number; hole?: string }) {
  const dripPts = DRIPS.map((deg) => {
    const rad = (deg * Math.PI) / 180
    return { x: 60 + Math.cos(rad) * 38, y: 60 + Math.sin(rad) * 38 }
  })
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={flavor.id}>
      <circle cx="60" cy="60" r="52" fill={flavor.dough} />
      <circle cx="60" cy="60" r="52" fill="none" stroke="#00000022" strokeWidth="2" />
      {dripPts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="9" fill={flavor.glaze} />
      ))}
      <circle cx="60" cy="60" r="40" fill={flavor.glaze} />
      {flavor.topping === 'drizzle' && (
        <g stroke={flavor.drizzleColor} strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.9">
          <path d="M28 48 Q 45 38 60 48 T 92 48" />
          <path d="M30 66 Q 48 56 64 66 T 90 66" />
        </g>
      )}
      {flavor.topping === 'bacon' && (
        <g>
          {[{ x: 38, y: 38, r: -25 }, { x: 62, y: 46, r: 15 }, { x: 48, y: 72, r: -55 }].map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
              <rect x="-14" y="-4" width="28" height="8" rx="4" fill="#a34a2a" />
              <rect x="-14" y="-1.5" width="28" height="3" rx="1.5" fill="#d97b4f" />
            </g>
          ))}
        </g>
      )}
      {flavor.topping === 'crumbs' && (
        <g fill="#3d2b1f">
          {[{ x: 36, y: 40 }, { x: 66, y: 34 }, { x: 84, y: 52 }, { x: 40, y: 70 }, { x: 62, y: 78 }, { x: 80, y: 72 }, { x: 52, y: 52 }].map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={i % 2 === 0 ? 3 : 2.2} />
          ))}
        </g>
      )}
      {flavor.topping === 'salt' && (
        <g fill="#fff">
          {[{ x: 38, y: 42 }, { x: 64, y: 36 }, { x: 82, y: 54 }, { x: 42, y: 70 }, { x: 66, y: 78 }, { x: 78, y: 70 }].map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width="4" height="4" rx="1" transform={`rotate(${i * 30} ${c.x + 2} ${c.y + 2})`} />
          ))}
        </g>
      )}
      {flavor.topping === 'zest' && (
        <g fill="#7ec850">
          {[{ x: 40, y: 44 }, { x: 66, y: 38 }, { x: 80, y: 56 }, { x: 44, y: 70 }, { x: 68, y: 76 }].map((c, i) => (
            <rect key={i} x={c.x} y={c.y} width="7" height="2.5" rx="1.2" transform={`rotate(${i * 47} ${c.x} ${c.y})`} />
          ))}
        </g>
      )}
      {flavor.topping === 'sprinkles' &&
        SPRINKLES.map((s, i) => (
          <rect
            key={i}
            x={60 + s.x - 4}
            y={60 + s.y - 1.5}
            width="8"
            height="3"
            rx="1.5"
            fill={flavor.sprinkles[i % flavor.sprinkles.length]}
            transform={`rotate(${s.r} ${60 + s.x} ${60 + s.y})`}
          />
        ))}
      <circle cx="60" cy="60" r="14" fill={hole} stroke={flavor.dough} strokeWidth="2" />
    </svg>
  )
}

/* --------------------------------- app ----------------------------------- */

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [box, setBox] = useState<(string | null)[]>(EMPTY_BOX)
  const [activeSlot, setActiveSlot] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [step, setStep] = useState<'cart' | 'checkout' | 'done'>('cart')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [method, setMethod] = useState<'pickup' | 'delivery'>('pickup')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string }>({})
  const [orderNo, setOrderNo] = useState('')
  const [justAdded, setJustAdded] = useState(0)

  const rtl = lang === 'ar'
  const filled = box.filter(Boolean).length
  const boxFull = filled === 6
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => s + (i.kind === 'box' ? BOX_PRICE : SINGLE_PRICE) * i.qty, 0)

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('sixer-lang', lang)
    } catch {
      // storage unavailable
    }
  }, [lang, rtl])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // storage unavailable
    }
  }, [cart])

  const flavorById = useMemo(() => {
    const m = new Map<string, Flavor>()
    FLAVORS.forEach((f) => m.set(f.id, f))
    return m
  }, [])

  const flavorLabel = (index: number, key: 'Name' | 'Desc') =>
    t(`f${index + 1}${key}`)

  const visibleFlavors = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return FLAVORS
    return FLAVORS.filter((f, i) => {
      const hay = [
        flavorLabel(i, 'Name'),
        flavorLabel(i, 'Desc'),
        (dicts.en as unknown as Record<string, string>)[`f${i + 1}Name`] ?? '',
        (dicts.ar as unknown as Record<string, string>)[`f${i + 1}Name`] ?? '',
        (dicts.en as unknown as Record<string, string>)[`f${i + 1}Desc`] ?? '',
        (dicts.ar as unknown as Record<string, string>)[`f${i + 1}Desc`] ?? '',
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  function pickFlavor(id: string) {
    setBox((prev) => {
      const next = [...prev]
      if (activeSlot !== null) {
        next[activeSlot] = id
        return next
      }
      const empty = next.indexOf(null)
      if (empty === -1) return prev
      next[empty] = id
      return next
    })
  }

  function surpriseMe() {
    const picks: string[] = []
    for (let i = 0; i < 6; i++) {
      picks.push(FLAVORS[Math.floor(Math.random() * FLAVORS.length)].id)
    }
    setBox(picks)
    setActiveSlot(null)
  }

  function addBoxToCart() {
    if (!boxFull) return
    const flavors = box.filter((f): f is string => f !== null)
    setCart((prev) => [...prev, { kind: 'box', id: `box-${Date.now()}`, flavors, qty: 1 }])
    setBox(EMPTY_BOX)
    setActiveSlot(null)
    setJustAdded((n) => n + 1)
    setStep('cart')
    setDrawerOpen(true)
  }

  function addSingle(flavorId: string) {
    setCart((prev) => {
      const found = prev.find((i) => i.kind === 'single' && i.flavorId === flavorId)
      if (found) {
        return prev.map((i) => (i === found ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...prev, { kind: 'single', id: `single-${flavorId}-${Date.now()}`, flavorId, qty: 1 }]
    })
    setJustAdded((n) => n + 1)
  }

  function changeQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    )
  }

  function placeOrder() {
    const errs: { name?: string; phone?: string; address?: string } = {}
    if (!name.trim()) errs.name = t('errName')
    if (phone.replace(/\D/g, '').length < 7) errs.phone = t('errPhone')
    if (method === 'delivery' && !address.trim()) errs.address = t('errAddress')
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setOrderNo(`SIX-${Math.floor(100000 + Math.random() * 900000)}`)
    setCart([])
    setStep('done')
  }

  const boxFlavorNames = (flavors: string[]) =>
    flavors.map((id) => {
      const idx = FLAVORS.findIndex((f) => f.id === id)
      return idx >= 0 ? flavorLabel(idx, 'Name') : id
    })

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#fff7ec] text-[#4a2c1a]">
      {/* header */}
      <header className="sticky top-0 z-40 border-b-4 border-[#ff7aa2] bg-[#fff7ec]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ff7aa2]">
              <DonutSvg flavor={FLAVORS[0]} size={34} hole="#ff7aa2" />
            </span>
            <span className="font-display text-3xl font-extrabold leading-none tracking-tight">
              six<span className="text-[#ff7aa2]">.</span>
            </span>
            <span className="hidden text-xs font-bold uppercase tracking-widest text-[#b98a6a] sm:inline">
              {t('brandTag')}
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
            <a href="#pick" className="hover:text-[#ff7aa2]">{t('navPick')}</a>
            <a href="#flavors" className="hover:text-[#ff7aa2]">{t('navFlavors')}</a>
            <a href="#how" className="hover:text-[#ff7aa2]">{t('navHow')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <div className="flex overflow-hidden rounded-full border-2 border-[#4a2c1a] text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-3 py-1.5 ${lang === 'en' ? 'bg-[#4a2c1a] text-white' : 'bg-white'}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('ar')}
                className={`px-3 py-1.5 ${lang === 'ar' ? 'bg-[#4a2c1a] text-white' : 'bg-white'}`}
              >
                عربي
              </button>
            </div>
            <button
              type="button"
              onClick={() => { setStep('cart'); setDrawerOpen(true) }}
              className="relative flex items-center gap-2 rounded-full bg-[#4a2c1a] px-4 py-2 text-sm font-extrabold text-white transition hover:bg-[#ff7aa2]"
              aria-label={t('cart')}
            >
              <ShoppingCart size={18} weight="bold" />
              <span className="hidden sm:inline">{t('cart')}</span>
              {cartCount > 0 && (
                <span
                  key={`${cartCount}-${justAdded}`}
                  className="badge-pop absolute -top-2 -end-2 grid h-6 w-6 place-items-center rounded-full bg-[#ff7aa2] text-xs font-extrabold text-white ring-2 ring-[#fff7ec]"
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* hero */}
      <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-12 text-center sm:pt-16">
        <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-widest text-[#ff5d8f] shadow-sm">
          <Sparkle size={14} weight="fill" /> {t('heroEyebrow')}
        </p>
        <h1 className="font-display mx-auto mt-5 max-w-3xl text-5xl font-extrabold leading-[1.05] sm:text-7xl">
          {t('heroTitle')}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base font-semibold text-[#8a6a52] sm:text-lg">{t('heroSub')}</p>
        <div className="mt-6 flex items-center justify-center gap-2 sm:gap-4">
          <div className="float-slow"><DonutSvg flavor={FLAVORS[0]} size={84} /></div>
          <div className="float-slow" style={{ animationDelay: '0.6s' }}><DonutSvg flavor={FLAVORS[1]} size={104} /></div>
          <div className="float-slow" style={{ animationDelay: '1.2s' }}><DonutSvg flavor={FLAVORS[6]} size={84} /></div>
        </div>
        <a
          href="#pick"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#ff7aa2] px-7 py-3.5 text-base font-extrabold text-white shadow-lg shadow-pink-200 transition hover:scale-105 hover:bg-[#ff5d8f]"
        >
          <Basket size={20} weight="bold" /> {t('heroCta')}
        </a>
        <p className="mt-3 text-sm font-bold text-[#b98a6a]">{t('heroNote')}</p>
      </section>

      {/* picker */}
      <section id="pick" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          {/* the box */}
          <div className="lg:sticky lg:top-24">
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t('boxTitle')}</h2>
            <p className="mt-2 text-sm font-semibold text-[#8a6a52]">{t('boxSub')}</p>

            <div className="mt-5 rounded-[2rem] border-4 border-[#ff7aa2] bg-white p-4 shadow-xl shadow-pink-100 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#ffe4ec] px-3 py-1 text-xs font-extrabold text-[#d14d7c]">
                  {t('boxDeal')} · {money(BOX_PRICE)}
                </span>
                <span className="text-sm font-extrabold">
                  {filled} / 6 <span className="font-bold text-[#b98a6a]">{t('pickedLabel')}</span>
                </span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-[#ffe4ec]">
                <div
                  className="h-full rounded-full bg-[#ff7aa2] transition-all duration-500"
                  style={{ width: `${(filled / 6) * 100}%` }}
                />
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {box.map((flavorId, slot) => {
                  const flavor = flavorId ? flavorById.get(flavorId) : undefined
                  const idx = flavorId ? FLAVORS.findIndex((f) => f.id === flavorId) : -1
                  const selected = activeSlot === slot
                  return (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setActiveSlot(selected ? null : slot)}
                      className={`relative flex min-h-[7.5rem] flex-col items-center justify-center rounded-3xl border-2 p-2 transition ${
                        selected
                          ? 'border-[#ff7aa2] bg-[#fff0f4] ring-4 ring-[#ff7aa2]/30'
                          : 'border-dashed border-[#e8c9a8] bg-[#fffaf3] hover:border-[#ff7aa2]'
                      }`}
                      aria-label={flavor ? flavorLabel(idx, 'Name') : `${t('slotEmpty')} ${slot + 1}`}
                    >
                      {flavor ? (
                        <>
                          <span className="pop-in" key={flavor.id}>
                            <DonutSvg flavor={flavor} size={72} hole="#fff" />
                          </span>
                          <span className="mt-1 text-center text-[11px] font-extrabold leading-tight">
                            {flavorLabel(idx, 'Name')}
                          </span>
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation()
                              setBox((prev) => {
                                const next = [...prev]
                                next[slot] = null
                                return next
                              })
                              setActiveSlot((a) => (a === slot ? null : a))
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') e.preventDefault()
                            }}
                            className="absolute -top-1.5 -end-1.5 grid h-6 w-6 place-items-center rounded-full bg-[#4a2c1a] text-white shadow hover:bg-[#ff5d8f]"
                            aria-label={t('slotClear')}
                            title={t('slotClear')}
                          >
                            <X size={13} weight="bold" />
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-dashed border-[#e8c9a8] font-display text-xl font-extrabold text-[#d9b48f]">
                            {slot + 1}
                          </span>
                          <span className="mt-2 text-[11px] font-bold text-[#c9a37e]">{t('slotEmpty')}</span>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>

              <p className="mt-4 text-xs font-semibold leading-relaxed text-[#8a6a52]">
                {activeSlot !== null && box[activeSlot]
                  ? t('slotSelected')
                  : t('pickHint')}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={surpriseMe}
                  className="inline-flex items-center gap-2 rounded-full bg-[#ffd93d] px-4 py-2.5 text-sm font-extrabold text-[#4a2c1a] shadow transition hover:scale-105"
                >
                  <DiceFive size={18} weight="bold" /> {t('surpriseMe')}
                </button>
                <button
                  type="button"
                  onClick={() => { setBox(EMPTY_BOX); setActiveSlot(null) }}
                  disabled={filled === 0}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#4a2c1a] px-4 py-2.5 text-sm font-extrabold transition hover:bg-[#4a2c1a] hover:text-white disabled:opacity-40"
                >
                  <Trash size={16} weight="bold" /> {t('clearBox')}
                </button>
              </div>

              <button
                type="button"
                onClick={addBoxToCart}
                disabled={!boxFull}
                className="mt-4 w-full rounded-full bg-[#4a2c1a] py-3.5 text-base font-extrabold text-white transition hover:bg-[#ff7aa2] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t('addBoxToCart')} · {money(BOX_PRICE)}
              </button>
              <p className={`mt-2 text-center text-xs font-bold ${boxFull ? 'text-[#3d9b4f]' : 'text-[#b98a6a]'}`}>
                {boxFull ? t('boxFull') : t('boxNotFull')}
              </p>
              <p className="mt-1 text-center text-[11px] font-semibold text-[#c9a37e]">{t('boxPriceNote')}</p>
            </div>
          </div>

          {/* flavors */}
          <div id="flavors" className="scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{t('navFlavors')}</h2>
              <label className="relative">
                <span className="sr-only">{t('searchLabel')}</span>
                <MagnifyingGlass size={18} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-[#b98a6a]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-64 max-w-full rounded-full border-2 border-[#e8c9a8] bg-white py-2.5 pe-4 ps-10 text-sm font-semibold outline-none placeholder:text-[#c9a37e] focus:border-[#ff7aa2]"
                />
              </label>
            </div>
            {search && (
              <button type="button" onClick={() => setSearch('')} className="mt-2 text-xs font-bold text-[#ff5d8f] underline">
                {t('clearSearch')}
              </button>
            )}

            {visibleFlavors.length === 0 ? (
              <p className="mt-8 rounded-3xl bg-white p-8 text-center font-bold text-[#8a6a52]">{t('noResults')}</p>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
                {visibleFlavors.map((flavor) => {
                  const idx = FLAVORS.findIndex((f) => f.id === flavor.id)
                  const inBox = box.filter((b) => b === flavor.id).length
                  return (
                    <article
                      key={flavor.id}
                      className="fade-up flex flex-col items-center rounded-[1.75rem] border-2 border-[#ffe0e8] bg-white p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-pink-100"
                    >
                      <button
                        type="button"
                        onClick={() => pickFlavor(flavor.id)}
                        className="group relative"
                        aria-label={`${flavorLabel(idx, 'Name')} — ${t('pickHint')}`}
                      >
                        <span className="block transition group-hover:scale-110 group-hover:rotate-6">
                          <DonutSvg flavor={flavor} size={104} hole="#fff" />
                        </span>
                        {inBox > 0 && (
                          <span className="absolute -top-1 -end-1 grid h-7 w-7 place-items-center rounded-full bg-[#ff7aa2] text-xs font-extrabold text-white ring-2 ring-white">
                            ×{inBox}
                          </span>
                        )}
                      </button>
                      <span className="mt-1 rounded-full bg-[#ffe4ec] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#d14d7c]">
                        {t(flavor.tag)}
                      </span>
                      <h3 className="font-display mt-2 text-lg font-extrabold leading-tight">{flavorLabel(idx, 'Name')}</h3>
                      <p className="mt-1 min-h-[2.5rem] text-xs font-semibold leading-relaxed text-[#8a6a52]">
                        {flavorLabel(idx, 'Desc')}
                      </p>
                      <div className="mt-3 flex w-full flex-col gap-2">
                        <button
                          type="button"
                          onClick={() => pickFlavor(flavor.id)}
                          className="w-full rounded-full bg-[#ff7aa2] py-2.5 text-sm font-extrabold text-white transition hover:bg-[#ff5d8f]"
                        >
                          {t('navPick')}
                        </button>
                        <button
                          type="button"
                          onClick={() => addSingle(flavor.id)}
                          className="w-full rounded-full border-2 border-[#4a2c1a] py-2 text-xs font-extrabold transition hover:bg-[#4a2c1a] hover:text-white"
                        >
                          {t('singleAdd')} · {money(SINGLE_PRICE)}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
            <p className="mt-4 text-center text-xs font-bold text-[#b98a6a]">
              {t('singlePrice')} · {t('boxPriceNote')}
            </p>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-16">
        <h2 className="font-display text-center text-3xl font-extrabold sm:text-4xl">{t('howTitle')}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            { icon: <Basket size={28} weight="bold" />, title: t('how1Title'), text: t('how1Text') },
            { icon: <DiceFive size={28} weight="bold" />, title: t('how2Title'), text: t('how2Text') },
            { icon: <Gift size={28} weight="bold" />, title: t('how3Title'), text: t('how3Text') },
          ].map((s, i) => (
            <div key={i} className="rounded-[1.75rem] bg-white p-6 text-center shadow-sm">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#ffe4ec] text-[#ff5d8f]">{s.icon}</span>
              <h3 className="font-display mt-4 text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-sm font-semibold leading-relaxed text-[#8a6a52]">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* footer */}
      <footer className="border-t-4 border-[#ff7aa2] bg-[#4a2c1a] py-10 text-[#ffe9d6]">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="font-display text-3xl font-extrabold text-white">
            six<span className="text-[#ff7aa2]">.</span>
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-semibold leading-relaxed">{t('footerNote')}</p>
          <p className="mx-auto mt-2 max-w-2xl text-xs font-semibold leading-relaxed text-[#d9b48f]">{t('footerSource')}</p>
          <p className="mt-2 text-xs font-semibold text-[#d9b48f]">{t('footerRights')}</p>
        </div>
      </footer>

      {/* cart drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label={t('close')}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <aside className="drawer-slide absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-[#fff7ec] shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-[#ffe0e8] px-5 py-4">
              <h2 className="font-display text-2xl font-extrabold">
                {step === 'checkout' ? t('checkoutTitle') : step === 'done' ? t('orderDone') : t('cartTitle')}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full bg-white shadow hover:bg-[#ffe4ec]"
                aria-label={t('close')}
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {cart.length === 0 ? (
                    <div className="py-10 text-center">
                      <span className="mx-auto block w-fit"><DonutSvg flavor={FLAVORS[0]} size={72} /></span>
                      <p className="mt-4 font-bold text-[#8a6a52]">{t('cartEmpty')}</p>
                      <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="mt-5 rounded-full bg-[#ff7aa2] px-5 py-2.5 text-sm font-extrabold text-white"
                      >
                        {t('cartBrowse')}
                      </button>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {cart.map((item) => {
                        const price = item.kind === 'box' ? BOX_PRICE : SINGLE_PRICE
                        return (
                          <li key={item.id} className="rounded-3xl bg-white p-4 shadow-sm">
                            <div className="flex items-start gap-3">
                              {item.kind === 'box' ? (
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#ffe4ec]">
                                  <Basket size={26} className="text-[#ff5d8f]" weight="bold" />
                                </span>
                              ) : (
                                <span className="shrink-0">
                                  <DonutSvg flavor={flavorById.get(item.flavorId) ?? FLAVORS[0]} size={56} hole="#fff" />
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="font-extrabold">
                                  {item.kind === 'box'
                                    ? t('boxItem')
                                    : `${t('singleItem')} — ${flavorLabel(FLAVORS.findIndex((f) => f.id === item.flavorId), 'Name')}`}
                                </p>
                                {item.kind === 'box' && (
                                  <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[#8a6a52]">
                                    {boxFlavorNames(item.flavors).join(' · ')}
                                  </p>
                                )}
                                <p className="mt-1 text-sm font-extrabold text-[#ff5d8f]">{money(price)}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setCart((prev) => prev.filter((i) => i.id !== item.id))}
                                className="text-xs font-bold text-[#b98a6a] underline"
                              >
                                {t('remove')}
                              </button>
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-xs font-bold text-[#b98a6a]">{t('qty')}</span>
                              <span className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => changeQty(item.id, -1)}
                                  className="grid h-8 w-8 place-items-center rounded-full bg-[#ffe4ec] font-extrabold"
                                  aria-label="−"
                                >
                                  <Minus size={14} weight="bold" />
                                </button>
                                <span className="w-6 text-center font-extrabold">{item.qty}</span>
                                <button
                                  type="button"
                                  onClick={() => changeQty(item.id, 1)}
                                  className="grid h-8 w-8 place-items-center rounded-full bg-[#ffe4ec] font-extrabold"
                                  aria-label="+"
                                >
                                  <Plus size={14} weight="bold" />
                                </button>
                              </span>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="border-t-2 border-[#ffe0e8] bg-white px-5 py-4">
                    <div className="flex justify-between text-base font-extrabold">
                      <span>{t('total')}</span>
                      <span>{money(subtotal)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="mt-3 w-full rounded-full bg-[#4a2c1a] py-3.5 font-extrabold text-white transition hover:bg-[#ff7aa2]"
                    >
                      {t('checkout')} · {money(subtotal)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      className="mt-2 w-full py-2 text-sm font-bold text-[#8a6a52]"
                    >
                      {t('continueShopping')}
                    </button>
                  </div>
                )}
              </>
            )}

            {step === 'checkout' && (
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <p className="rounded-2xl bg-[#fff3cd] px-4 py-3 text-xs font-bold leading-relaxed text-[#7a5b12]">
                  {t('checkoutNote')}
                </p>
                <div className="mt-4 space-y-4">
                  <div>
                    <label htmlFor="co-name" className="text-sm font-extrabold">{t('name')}</label>
                    <input
                      id="co-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1 w-full rounded-2xl border-2 border-[#e8c9a8] bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#ff7aa2]"
                    />
                    {errors.name && <p className="mt-1 text-xs font-bold text-red-600">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="co-phone" className="text-sm font-extrabold">{t('phone')}</label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-2xl border-2 border-[#e8c9a8] bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#ff7aa2]"
                    />
                    {errors.phone && <p className="mt-1 text-xs font-bold text-red-600">{errors.phone}</p>}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold">{t('checkout')}</p>
                    <div className="mt-1 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setMethod('pickup')}
                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-extrabold ${
                          method === 'pickup' ? 'border-[#ff7aa2] bg-[#ffe4ec]' : 'border-[#e8c9a8] bg-white'
                        }`}
                      >
                        <CookingPot size={18} /> {t('pickup')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMethod('delivery')}
                        className={`flex items-center justify-center gap-2 rounded-2xl border-2 py-3 text-sm font-extrabold ${
                          method === 'delivery' ? 'border-[#ff7aa2] bg-[#ffe4ec]' : 'border-[#e8c9a8] bg-white'
                        }`}
                      >
                        <Truck size={18} /> {t('delivery')}
                      </button>
                    </div>
                  </div>
                  {method === 'delivery' && (
                    <>
                      <div>
                        <label htmlFor="co-address" className="text-sm font-extrabold">{t('address')}</label>
                        <input
                          id="co-address"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          className="mt-1 w-full rounded-2xl border-2 border-[#e8c9a8] bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#ff7aa2]"
                        />
                        {errors.address && <p className="mt-1 text-xs font-bold text-red-600">{errors.address}</p>}
                      </div>
                      <div>
                        <label htmlFor="co-city" className="text-sm font-extrabold">{t('city')}</label>
                        <input
                          id="co-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="mt-1 w-full rounded-2xl border-2 border-[#e8c9a8] bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#ff7aa2]"
                        />
                      </div>
                    </>
                  )}
                  <div className="flex justify-between rounded-2xl bg-white px-4 py-3 text-base font-extrabold shadow-sm">
                    <span>{t('total')}</span>
                    <span>{money(subtotal)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={placeOrder}
                    className="w-full rounded-full bg-[#ff7aa2] py-3.5 font-extrabold text-white transition hover:bg-[#ff5d8f]"
                  >
                    {t('placeOrder')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="w-full py-2 text-sm font-bold text-[#8a6a52]"
                  >
                    {t('backToShop')}
                  </button>
                </div>
              </div>
            )}

            {step === 'done' && (
              <div className="flex-1 overflow-y-auto px-5 py-10 text-center">
                <CheckCircle size={64} weight="fill" className="mx-auto text-[#3d9b4f]" />
                <h3 className="font-display mt-4 text-2xl font-extrabold">{t('orderDone')}</h3>
                <p className="mt-2 text-sm font-semibold leading-relaxed text-[#8a6a52]">{t('orderThanks')}</p>
                <p className="mt-5 inline-block rounded-full bg-white px-5 py-2.5 text-sm font-extrabold shadow-sm">
                  {t('orderNumber')}: {orderNo}
                </p>
                <button
                  type="button"
                  onClick={() => { setDrawerOpen(false); setStep('cart') }}
                  className="mt-8 block w-full rounded-full bg-[#4a2c1a] py-3.5 font-extrabold text-white"
                >
                  {t('continueShopping')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
