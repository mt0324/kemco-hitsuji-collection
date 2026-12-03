import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react"
import { imageCandidates, sectionOf, workById, type Work } from "./data"

// ---- 作品画像 -------------------------------------------------------------
// works/H12.webp などの切り抜き画像（透過）。ない作品はセクション色の「札」で代替表示
const missing = new Set<string>()
const aspects = new Map<string, number>() // 作品ID → 画像の縦横比（幅/高さ）
export const aspectOf = (id: string) => aspects.get(id)

export function Artwork({
  work,
  className = "",
  style,
  onAspect,
}: {
  work: Work
  className?: string
  style?: CSSProperties
  onAspect?: (aspect: number) => void
}) {
  const [, rerender] = useState(0)
  const src = imageCandidates(work).find((c) => !missing.has(c))
  useEffect(() => {
    if (!src) onAspect?.(TAG_ASPECT)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])
  if (!src) return <Tag work={work} className={className} style={style} />
  return (
    <img
      key={src}
      src={src}
      alt={work.title}
      className={`artwork ${className}`}
      style={style}
      draggable={false}
      onLoad={(e) => {
        const img = e.currentTarget
        if (img.naturalWidth && img.naturalHeight) {
          const a = img.naturalWidth / img.naturalHeight
          aspects.set(work.id, a)
          onAspect?.(a)
        }
      }}
      onError={() => {
        missing.add(src)
        rerender((n) => n + 1)
      }}
    />
  )
}

export const TAG_ASPECT = 0.74

// 画像がない作品の札：セクション色の地に作品番号と短い名前
export function Tag({ work, className = "", style }: { work: Work; className?: string; style?: CSSProperties }) {
  const s = sectionOf(work)
  return (
    <div
      className={`artwork tag ${className}`}
      style={{ ...style, ["--sec" as string]: s.color, ["--sec-ink" as string]: s.ink }}
      role="img"
      aria-label={work.title}
    >
      <span className="tag-id">{work.id}</span>
      <span className="tag-label">{work.title.replace(/[『』]/g, "")}</span>
    </div>
  )
}

// ---- 小さな部品 -----------------------------------------------------------
export function SectionMark({ work }: { work: Work }) {
  const s = sectionOf(work)
  return (
    <span className="section-mark" style={{ ["--sec" as string]: s.color }}>
      <i aria-hidden="true" />
      <span className="section-no">{s.no}</span>
      {s.name}
    </span>
  )
}

// お気に入りの印（朱の落款）
export function Seal({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`seal ${className}`} style={{ width: size, height: size, fontSize: size * 0.62 }} aria-hidden="true">
      好
    </span>
  )
}

export function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick} aria-label="KeMCo Collection ホーム">
      <span className="brand-main">KeMCo</span>
      <span className="brand-sub" aria-hidden="true">
        {"COLLECTION".split("").map((c, i) => (
          <span key={i}>{c}</span>
        ))}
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
    dialog.focus()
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
          <button className="modal-close" aria-label="閉じる" onClick={close}>
            閉じる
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
      <p>
        作品のNFCタグに
        <br />
        スマートフォンをかざしてください
      </p>
    </div>
  )
}

// ---- 落下・積み重ね ------------------------------------------------------
// 作品の縦横比に合わせた長方形どうしで衝突させる（回転は見た目だけの小さな傾き）
type Body = {
  x: number
  y: number
  vx: number
  vy: number
  w: number
  h: number
  tilt: number
  lx?: number
  ly?: number
  lw?: number
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
const clampAspect = (a: number) => Math.min(1.8, Math.max(0.55, a))

// 作品数とエリアの大きさから、1点あたりの基準の大きさを決める（多いほど小さく）
export function unitFor(width: number, height: number, n: number) {
  const byArea = Math.sqrt((0.5 * width * height) / Math.max(n, 1))
  return Math.max(34, Math.min(width / 3.6, 118, byArea))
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
  const ratio = useRef<Record<string, number>>({})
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
      const unit = unitFor(width, height, ids.length)
      // 最初の描画（起動時の復元）のときだけ、棚に並べるように下から詰めて置く
      const fresh = Object.keys(bodies.current).length === 0
      let shelfX = 0,
        shelfY = height,
        shelfH = 0
      // 指定した横幅の範囲で、いちばん上にある作品の上端
      const topAt = (x0: number, x1: number) =>
        Object.values(bodies.current).reduce(
          (top, o) => (o.x + o.w / 2 > x0 && o.x - o.w / 2 < x1 ? Math.min(top, o.y - o.h / 2) : top),
          height,
        )
      ids.forEach((id) => {
        const a = clampAspect(ratio.current[id] ?? aspectOf(id) ?? TAG_ASPECT)
        const k = favRef.current.includes(id) ? 1.18 : 1
        const tw = unit * Math.sqrt(a) * k,
          th = (unit / Math.sqrt(a)) * k
        let b = bodies.current[id]
        if (!b) {
          const h = hash(id)
          const x = tw / 2 + (h % Math.max(1, Math.round(width - tw)))
          if (fresh && (reduced || settled.includes(id))) {
            if (shelfX + tw > width) {
              shelfX = 0
              shelfY -= shelfH
              shelfH = 0
            }
            b = { x: shelfX + tw / 2, y: shelfY - th / 2, vx: 0, vy: 0, w: tw, h: th, tilt: 0 }
            shelfX += tw
            shelfH = Math.max(shelfH, th)
          } else if (reduced) {
            // 動きを減らす設定：落とさずに、山のいちばん上に置く
            b = { x, y: topAt(x - tw / 2, x + tw / 2) - th / 2, vx: 0, vy: 0, w: tw, h: th, tilt: 0 }
          } else {
            b = { x, y: -th, vx: (h % 2 ? 1 : -1) * 0.8, vy: 0, w: tw, h: th, tilt: 0 }
          }
          b.tilt = (((h % 9) - 4) * 1.4 * Math.PI) / 180
          bodies.current[id] = b
        }
        b.w += (tw - b.w) * 0.25
        b.h += (th - b.h) * 0.25
        b.vy += 0.32 * dt
        b.x += b.vx * dt
        b.y += b.vy * dt
        b.vx *= 0.985
        if (b.y + b.h / 2 > height) {
          b.y = height - b.h / 2
          b.vy = b.vy > 1.2 ? -b.vy * 0.22 : 0
          b.vx *= 0.8
        }
        if (b.x - b.w / 2 < 0) {
          b.x = b.w / 2
          b.vx = Math.abs(b.vx) * 0.3
        } else if (b.x + b.w / 2 > width) {
          b.x = width - b.w / 2
          b.vx = -Math.abs(b.vx) * 0.3
        }
      })
      // 長方形どうしの重なりを、めり込みの小さい方向へ押し戻す
      for (let pass = 0; pass < 5; pass++) {
        for (let i = 0; i < ids.length; i++) {
          const a = bodies.current[ids[i]]
          for (let j = i + 1; j < ids.length; j++) {
            const b = bodies.current[ids[j]]
            const ox = (a.w + b.w) / 2 - Math.abs(b.x - a.x)
            const oy = (a.h + b.h) / 2 - Math.abs(b.y - a.y)
            if (ox <= 0 || oy <= 0) continue
            if (oy < ox) {
              const top = a.y < b.y ? a : b,
                bottom = top === a ? b : a
              top.y -= oy * 0.75
              bottom.y += oy * 0.25
              if (top.vy > bottom.vy) top.vy = bottom.vy
              // 重心が下の作品の上に載っていれば静止、はみ出していれば横へすべり落ちる
              const off = top.x - bottom.x
              if (Math.abs(off) <= bottom.w / 2) {
                top.vx *= 0.8
              } else {
                const dir = Math.sign(off) || 1
                const atWall = dir > 0 ? top.x + top.w / 2 >= width - 0.5 : top.x - top.w / 2 <= 0.5
                // 壁に当たって落ちられないときは、内側へ戻して載せる
                top.vx = (atWall ? -dir : dir) * 1.4
              }
            } else {
              const left = a.x < b.x ? a : b,
                right = left === a ? b : a
              left.x -= ox / 2
              right.x += ox / 2
              const rel = left.vx - right.vx
              if (rel > 0) {
                left.vx -= rel * 0.5
                right.vx += rel * 0.5
              }
            }
          }
        }
      }
      ids.forEach((id) => {
        const b = bodies.current[id]
        b.x = Math.max(b.w / 2, Math.min(width - b.w / 2, b.x))
        b.y = Math.min(height - b.h / 2, b.y)
        if (Math.abs(b.vx) < 0.03) b.vx = 0
        const node = nodes.current[id]
        const moved =
          b.lx === undefined || Math.abs(b.x - b.lx) > 0.4 || Math.abs(b.y - b.ly!) > 0.4 || Math.abs(b.w - b.lw!) > 0.3
        if (node && moved) {
          b.lx = b.x
          b.ly = b.y
          b.lw = b.w
          node.style.width = `${b.w}px`
          node.style.height = `${b.h}px`
          node.style.transform = `translate(${b.x - b.w / 2}px, ${b.y - b.h / 2}px) rotate(${b.tilt}rad)`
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
            style={{ transform: "translate(-400px,-400px)" }}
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
            <Artwork work={w} onAspect={(a) => (ratio.current[id] = a)} />
            {fav && <Seal size={22} className="field-seal" />}
          </button>
        )
      })}
    </div>
  )
}
