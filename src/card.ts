import { imageCandidates, isPhoto, sectionOf, sections, shortLabel, workById, type Work } from "./data"

const W = 1080,
  H = 1440,
  LEFT = 85,
  RIGHT = 995,
  BOTTOM = 1330

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function fallback(ctx: CanvasRenderingContext2D, w: Work, cx: number, cy: number, r: number) {
  ctx.fillStyle = sectionOf(w).color
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#fffaf0"
  ctx.font = `${Math.round(r * 0.62)}px "Noto Serif JP", serif`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText(shortLabel(w), cx, cy + r * 0.04)
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1)
  return t + "…"
}

// 点数に応じて列数・行の高さを自動調整し、何点でも1080×1440に収める
export function layout(n: number, TOP = 300) {
  const areaW = RIGHT - LEFT,
    areaH = BOTTOM - TOP
  const cols = Math.min(8, Math.max(3, Math.ceil(Math.sqrt((n * areaW) / areaH))))
  const rows = Math.max(1, Math.ceil(n / cols))
  const cellW = areaW / cols
  const cellH = Math.min(cellW * 1.2, areaH / rows)
  return { cols, rows, cellW, cellH }
}

export async function renderCard(ids: string[], favorites: string[], date: string) {
  const items = ids.map((id) => workById(id)!).filter(Boolean)
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  await document.fonts.ready
  ctx.fillStyle = "#f3f0e7"
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = "#c9c8ba"
  ctx.strokeRect(38, 38, W - 76, H - 76)

  ctx.fillStyle = "#af5038"
  ctx.font = '26px "Noto Sans JP", sans-serif'
  ctx.fillText("KeMCo 新春展 ひつじ展", LEFT, 120)
  ctx.fillStyle = "#303a32"
  ctx.font = '46px "Noto Serif JP", serif'
  ctx.fillText("今日のコレクション", LEFT, 188)
  ctx.font = '24px "Noto Sans JP", sans-serif'
  ctx.fillStyle = "#616959"
  ctx.textAlign = "right"
  ctx.fillText(date, RIGHT, 120)
  ctx.fillText(`${items.length}点・お気に入り${favorites.length}点`, RIGHT, 188)
  ctx.textAlign = "left"

  // セクションの内訳バー
  const counts = sections.map((s) => ({ ...s, n: items.filter((w) => w.section === s.id).length }))
  let x = LEFT
  counts.forEach((s) => {
    if (!s.n) return
    const w = ((RIGHT - LEFT) * s.n) / items.length
    ctx.fillStyle = s.color
    ctx.fillRect(x, 222, w - 3, 10)
    x += w
  })
  let lx = LEFT,
    ly = 268
  ctx.font = '18px "Noto Sans JP", sans-serif'
  counts.forEach((s) => {
    if (!s.n) return
    const label = `${s.name} ${s.n}`
    const lw = ctx.measureText(label).width + 18
    if (lx + lw > RIGHT) {
      lx = LEFT
      ly += 32
    }
    ctx.fillStyle = s.color
    ctx.beginPath()
    ctx.arc(lx + 6, ly - 6, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#616959"
    ctx.fillText(label, lx + 18, ly)
    lx += lw + 24
  })
  const TOP = ly + 40

  const { cols, cellW, cellH } = layout(items.length, TOP)
  const fontSize = Math.max(12, Math.min(22, cellW / 11))
  const labelH = fontSize * 1.9
  await Promise.all(
    items.map(async (w, i) => {
      const col = i % cols,
        row = Math.floor(i / cols)
      const x0 = LEFT + col * cellW,
        y0 = TOP + row * cellH
      const box = Math.min(cellW - 16, cellH - labelH - 8)
      const cx = x0 + cellW / 2,
        cy = y0 + 4 + box / 2
      if (favorites.includes(w.id)) {
        ctx.strokeStyle = "#c6aa61"
        ctx.lineWidth = Math.max(3, box / 40)
        ctx.beginPath()
        ctx.arc(cx, cy, box / 2 + 2, 0, Math.PI * 2)
        ctx.stroke()
        ctx.lineWidth = 1
      }
      let drawn = false
      for (const src of imageCandidates(w)) {
        try {
          const img = await loadImage(src)
          if (isPhoto(src)) {
            // 写真は円く切り抜く
            const r = box * 0.45,
              s = Math.max((r * 2) / img.width, (r * 2) / img.height)
            ctx.save()
            ctx.beginPath()
            ctx.arc(cx, cy, r, 0, Math.PI * 2)
            ctx.clip()
            // imageFocus（例 "50% 15%"）に合わせて切り抜く位置をずらす
            const [fx, fy] = (w.imageFocus || "50% 50%").split(" ").map((v) => parseFloat(v) / 100)
            const dw = img.width * s,
              dh = img.height * s
            ctx.drawImage(img, cx - r - (dw - r * 2) * fx, cy - r - (dh - r * 2) * fy, dw, dh)
            ctx.restore()
          } else {
            const s = Math.min((box * 0.86) / img.width, (box * 0.86) / img.height)
            ctx.drawImage(img, cx - (img.width * s) / 2, cy - (img.height * s) / 2, img.width * s, img.height * s)
          }
          drawn = true
          break
        } catch {
          /* 次の候補へ */
        }
      }
      if (!drawn) fallback(ctx, w, cx, cy, box * 0.42)
      ctx.fillStyle = "#343b33"
      ctx.font = `${fontSize}px "Noto Sans JP", sans-serif`
      ctx.textAlign = "center"
      ctx.fillText(ellipsize(ctx, w.title, cellW - 12), cx, y0 + 4 + box + fontSize * 1.3)
      ctx.textAlign = "left"
    }),
  )
  return canvas.toDataURL("image/png")
}
