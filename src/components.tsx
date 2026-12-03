import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react"
import { imageCandidates, isPhoto, sectionOf, shortLabel, workById, type Work } from "./data"

const ICONS: Record<string, ReactNode> = {
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.61 2.24c-.68.35-1.11.95-1.11 1.76m0 3v.1" />
    </>
  ),
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />,
  scan: (
    <>
      <path d="M8 3H4a1 1 0 0 0-1 1v4m13-5h4a1 1 0 0 1 1 1v4M3 16v4a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1v-4M2 12h20" />
      <rect x="8" y="7" width="8" height="10" rx="1" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  pile: <path d="M3 19h18M5 16h6v-5H5zm8 0h6v-5h-6zM9 9h6V4H9z" />,
  end: <path d="M5 4v17M6 5q4-4 8-1t7-1v10q-3 4-7 1t-8 1" />,
  external: (
    <path d="M14 3h7v7m-1-6L10 14M10 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6" />
  ),
  phone: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="2" />
      <path d="M10 18h4M2 6q-3 5 0 10m20-10q3 5 0 10" />
    </>
  ),
  down: <path d="M12 3v17m-6-6 6 6 6-6" />,
  check: <path d="m5 12 4 4L19 6" />,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />,
  share: <path d="M12 16V3m-5 5 5-5 5 5M5 12v9h14v-9" />,
  list: (
    <>
      <path d="M8 5h13M8 12h13M8 19h13" />
      <circle cx="3" cy="5" r="1" />
      <circle cx="3" cy="12" r="1" />
      <circle cx="3" cy="19" r="1" />
    </>
  ),
  spark: <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z" />,
  link: (
    <path
      d="m10 13 4-4m-6 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"
      transform="translate(1 0)"
    />
  ),
}

export function Icon({ name, size = 20, ...props }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {ICONS[name] || ICONS.arrow}
    </svg>
  )
}

// 作品画像（works/H12.png・works/H12.jpg など）。どれもないときはセクション色の円で代替
const missing = new Set<string>()
export function Artwork({ work, className = "", style }: { work: Work; className?: string; style?: CSSProperties }) {
  const [, rerender] = useState(0)
  const src = imageCandidates(work).find((c) => !missing.has(c))
  if (!src)
    return (
      <div
        className={`artwork art-fallback ${className}`}
        style={{ ...style, ["--sec" as string]: sectionOf(work).color }}
        role="img"
        aria-label={work.title}
      >
        <span>{shortLabel(work)}</span>
      </div>
    )
  return (
    <img
      key={src}
      src={src}
      alt={work.title}
      className={`artwork ${isPhoto(src) ? "photo" : ""} ${className}`}
      style={isPhoto(src) && work.imageFocus ? { ...style, objectPosition: work.imageFocus } : style}
      draggable={false}
      onError={() => {
        missing.add(src)
        rerender((n) => n + 1)
      }}
    />
  )
}

export function SectionChip({ work }: { work: Work }) {
  const s = sectionOf(work)
  return (
    <span className="section-chip" style={{ ["--sec" as string]: s.color }}>
      {s.name}
    </span>
  )
}

export function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick} aria-label="KeMCo Collection ホーム">
      <span className="brand-mark">
        <span />
        <span />
        <span />
        <span />
      </span>
      <span className="brand-type">
        KeMCo<span>COLLECTION</span>
      </span>
    </button>
  )
}

export function Modal({
  children,
  close,
  label,
  className = "",
  showClose = true,
}: {
  children: ReactNode
  close: () => void
  label: string
  className?: string
  showClose?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    if (!dialog.open) dialog.showModal()
    dialog.focus() // 閉じるボタンにフォーカス枠が出ないように
    const before = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = before
      dialog.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      className={`modal ${className}`}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-inner">
        {showClose && (
          <button className="icon-button modal-close" aria-label="閉じる" onClick={close}>
            <Icon name="close" />
          </button>
        )}
        {children}
      </div>
    </dialog>
  )
}

export function WorkDescription({ text }: { text?: string }) {
  const paragraph = useRef<HTMLParagraphElement>(null)
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)
  useEffect(() => {
    const element = paragraph.current
    if (!element || expanded) return
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1)
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    measure()
    return () => observer.disconnect()
  }, [expanded, text])
  if (!text?.trim()) return null
  return (
    <div className="detail-caption">
      <p id="work-description" ref={paragraph} className={expanded ? undefined : "line-clamp-3"}>
        {text}
      </p>
      {(overflows || expanded) && (
        <button
          className="read-more"
          aria-expanded={expanded}
          aria-controls="work-description"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "閉じる" : "続きを読む"}
        </button>
      )}
    </div>
  )
}

export function EmptyCollection() {
  return (
    <div className="empty-field">
      <Icon name="scan" size={28} />
      <p>作品のタグにスマートフォンをかざしてください</p>
    </div>
  )
}

type Body = { x: number; y: number; vx: number; vy: number; angle: number; spin: number; r: number; lx?: number; ly?: number; la?: number; lr?: number }

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

// 作品数とエリアの大きさから半径を決める（多いほど小さく、エリアからあふれない）
export function radiusFor(width: number, height: number, n: number) {
  const byWidth = width / 8.3
  const byArea = Math.sqrt((0.65 * width * height) / (Math.max(n, 1) * Math.PI))
  return Math.max(17, Math.min(62, byWidth, byArea))
}

export function CollectionField({
  ids,
  favorites,
  settled,
  active,
  select,
  favorite,
}: {
  ids: string[]
  favorites: string[]
  settled: string[] // 起動時に復元した作品。落下させずに積んだ状態から始める
  active: boolean
  select: (id: string) => void
  favorite: (id: string) => void
}) {
  const field = useRef<HTMLDivElement>(null)
  const nodes = useRef<Record<string, HTMLButtonElement | null>>({})
  const bodies = useRef<Record<string, Body>>({})
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null)
  const held = useRef(false)
  const origin = useRef({ x: 0, y: 0 })
  const favRef = useRef(favorites)
  favRef.current = favorites
  const cancel = () => {
    if (hold.current) clearTimeout(hold.current)
  }
  useEffect(() => () => cancel(), [])

  useEffect(() => {
    if (!active || !field.current) return
    let frame = 0
    let previous = 0
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tick = (time: number) => {
      const { width, height } = field.current!.getBoundingClientRect()
      if (!width || !height) {
        frame = requestAnimationFrame(tick)
        return
      }
      const dt = previous ? Math.min((time - previous) / 16.67, 2) : 1
      previous = time
      const base = radiusFor(width, height, ids.length)
      const perRow = Math.max(1, Math.floor(width / (base * 2)))
      ids.forEach((id, i) => {
        const fav = favRef.current.includes(id)
        const target = base * (fav ? 1.15 : 1)
        let b = bodies.current[id]
        if (!b) {
          const h = hash(id)
          const stacked = reduced || settled.includes(id)
          const col = i % perRow,
            row = Math.floor(i / perRow)
          b = bodies.current[id] = {
            x: stacked
              ? base + col * base * 2 + (row % 2) * base * 0.5
              : base + (h % Math.max(1, Math.round(width - base * 2))),
            y: stacked ? height - base - row * base * 1.8 : -base * 2,
            vx: stacked ? 0 : (h % 2 ? 1 : -1) * 1.1,
            vy: 0,
            angle: ((h % 7) - 3) * 0.08,
            spin: stacked ? 0 : (h % 2 ? 1 : -1) * 0.009,
            r: target,
          }
        }
        b.r += (target - b.r) * 0.2
        b.vy += 0.27 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.angle += b.spin * dt
        b.vx *= 0.993
        b.spin *= 0.995
        if (b.y > height - b.r) {
          b.y = height - b.r
          b.vy = Math.abs(b.vy) > 1 ? -b.vy * 0.36 : 0
          b.vx *= 0.94
          b.spin *= 0.86
        }
        if (b.x < b.r || b.x > width - b.r) {
          b.x = Math.max(b.r, Math.min(width - b.r, b.x))
          b.vx *= -0.45
          b.spin *= -0.5
        }
      })
      for (let pass = 0; pass < 4; pass++) {
        ids.forEach((id, i) =>
          ids.slice(i + 1).forEach((other) => {
            const a = bodies.current[id],
              b = bodies.current[other]
            const dx = b.x - a.x,
              dy = b.y - a.y,
              dist = Math.hypot(dx, dy) || 0.01
            const min = (a.r + b.r) * 0.98
            if (dist >= min) return
            const nx = dx / dist,
              ny = dy / dist,
              overlap = (min - dist) / 2
            a.x -= nx * overlap
            a.y -= ny * overlap
            b.x += nx * overlap
            b.y += ny * overlap
            const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
            if (speed < 0) {
              a.vx += speed * nx * 0.58
              a.vy += speed * ny * 0.58
              b.vx -= speed * nx * 0.58
              b.vy -= speed * ny * 0.58
              a.spin += speed * 0.0008
              b.spin -= speed * 0.0008
            }
          }),
        )
      }
      ids.forEach((id) => {
        const b = bodies.current[id]
        b.x = Math.max(b.r, Math.min(width - b.r, b.x))
        b.y = Math.min(height - b.r, b.y)
        if (Math.abs(b.vx) < 0.03) b.vx = 0
        if (Math.abs(b.spin) < 0.0004) b.spin = 0
        const node = nodes.current[id]
        // 静止に近いときは描画を更新しない（細かな震えを止め、電池も節約）
        const moved =
          b.lx === undefined ||
          Math.abs(b.x - b.lx) > 0.4 ||
          Math.abs(b.y - b.ly!) > 0.4 ||
          Math.abs(b.angle - b.la!) > 0.004 ||
          Math.abs(b.r - b.lr!) > 0.3
        if (node && moved) {
          b.lx = b.x
          b.ly = b.y
          b.la = b.angle
          b.lr = b.r
          node.style.width = `${b.r * 2}px`
          node.style.height = `${b.r * 2}px`
          node.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.angle}rad)`
        }
      })
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [ids, active, settled])

  return (
    <div ref={field} className="collection-field" aria-label="集めた作品">
      {ids.length === 0 && <EmptyCollection />}
      <div className="field-floor" />
      {ids.map((id) => {
        const w = workById(id)!
        const fav = favorites.includes(id)
        return (
          <button
            key={id}
            data-id={id}
            ref={(el) => {
              nodes.current[id] = el
            }}
            className={`physics-art ${fav ? "is-favorite" : ""}`}
            style={{ transform: "translate(-200px,-200px)" }}
            aria-label={`${w.title}${fav ? "・お気に入り" : ""}`}
            aria-pressed={fav}
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              if (e.button !== 0) return
              cancel()
              held.current = false
              origin.current = { x: e.clientX, y: e.clientY }
              hold.current = setTimeout(() => {
                held.current = true
                favorite(id)
                navigator.vibrate?.(20)
              }, 550)
            }}
            onPointerMove={(e) => {
              if (Math.hypot(e.clientX - origin.current.x, e.clientY - origin.current.y) > 12) cancel()
            }}
            onPointerUp={cancel}
            onPointerCancel={cancel}
            onPointerLeave={cancel}
            onClick={() => {
              cancel()
              if (!held.current) select(id)
              held.current = false
            }}
          >
            <Artwork work={w} />
            <span className="favorite-spark">
              <Icon name="star" size={12} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
