import { imageCandidates, sectionOf, sections, workById, type Work } from "./data"

// 保存用の画像（1080×1440）。画面のまとめカードと同じ構成
const W = 1080,
  H = 1440,
  LEFT = 70,
  RIGHT = 1010,
  BOTTOM = 1320
const JP = '"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP", sans-serif'
const LATIN = `"Archivo", ${JP}`
const MONO = '"IBM Plex Mono", monospace'
const INK = "#111111",
  SEAL = "#e8340c"

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function seal(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate((-6 * Math.PI) / 180)
  ctx.fillStyle = SEAL
  ctx.fillRect(-size / 2, -size / 2, size, size)
  ctx.fillStyle = "#fff"
  ctx.font = `900 ${Math.round(size * 0.62)}px ${JP}`
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.fillText("好", 0, size * 0.04)
  ctx.restore()
}

// 画像がない作品の札
function tag(ctx: CanvasRenderingContext2D, w: Work, cx: number, cy: number, boxW: number, boxH: number) {
  const s = sectionOf(w)
  const th = Math.min(boxH, boxW / 0.74),
    tw = th * 0.74
  const x = cx - tw / 2,
    y = cy - th / 2
  ctx.fillStyle = s.color
  ctx.fillRect(x, y, tw, th)
  ctx.fillStyle = s.ink
  ctx.font = `800 ${Math.round(th * 0.24)}px ${LATIN}`
  ctx.textBaseline = "top"
  ctx.fillText(w.id, x + tw * 0.08, y + th * 0.07)
  // 作品名（最大4行）
  const fs = Math.max(10, Math.round(th * 0.105))
  ctx.font = `700 ${fs}px ${JP}`
  const title = w.title.replace(/[『』]/g, "")
  const lines: string[] = []
  let line = ""
  for (const ch of title) {
    if (ctx.measureText(line + ch).width > tw * 0.84) {
      lines.push(line)
      line = ch
    } else line += ch
  }
  if (line) lines.push(line)
  const shown = lines.slice(0, 4)
  if (lines.length > 4) shown[3] = shown[3].slice(0, -1) + "…"
  shown.forEach((l, i) => ctx.fillText(l, x + tw * 0.08, y + th - th * 0.07 - (shown.length - i) * fs * 1.25))
  ctx.textBaseline = "alphabetic"
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1)
  return t + "…"
}

// 点数に応じて列数・行の高さを自動調整し、何点でも1枚に収める
export function layout(n: number, top: number) {
  const areaW = RIGHT - LEFT,
    areaH = BOTTOM - top
  const cols = Math.min(8, Math.max(3, Math.ceil(Math.sqrt((n * areaW) / areaH))))
  const rows = Math.max(1, Math.ceil(n / cols))
  const cellW = areaW / cols
  const cellH = Math.min(cellW * 1.25, areaH / rows)
  return { cols, cellW, cellH }
}

export async function renderCard(ids: string[], favorites: string[], date: string) {
  const items = ids.map((id) => workById(id)!).filter(Boolean)
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!
  await document.fonts.ready
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = INK
  ctx.lineWidth = 8
  ctx.strokeRect(34, 34, W - 68, H - 68)

  ctx.fillStyle = INK
  ctx.font = `700 26px ${LATIN}`
  ctx.fillText("KeMCo 新春展 2027", LEFT, 112)
  ctx.font = `900 64px ${JP}`
  ctx.fillText("ひつじ展で出会った作品", LEFT, 190)
  ctx.textAlign = "right"
  ctx.font = `500 24px ${MONO}`
  ctx.fillText(date, RIGHT, 112)
  ctx.font = `800 44px ${LATIN}`
  const favText = `${favorites.length}`
  const favW = ctx.measureText(favText).width
  ctx.fillText(favText, RIGHT, 190)
  seal(ctx, RIGHT - favW - 26, 174, 30)
  ctx.font = `800 44px ${LATIN}`
  ctx.fillText(`${items.length}点`, RIGHT - favW - 60, 190)
  ctx.textAlign = "left"
  ctx.fillRect(LEFT, 220, RIGHT - LEFT, 4)

  // セクションの内訳
  const counts = sections.map((s) => ({ ...s, n: items.filter((w) => w.section === s.id).length }))
  let x = LEFT
  counts.forEach((s) => {
    if (!s.n) return
    const w = ((RIGHT - LEFT) * s.n) / items.length
    ctx.fillStyle = s.color
    ctx.fillRect(x, 246, w, 18)
    x += w
  })
  let lx = LEFT,
    ly = 300
  ctx.font = `700 22px ${JP}`
  counts.forEach((s) => {
    if (!s.n) return
    const label = `${s.name} ${s.n}`
    const lw = ctx.measureText(label).width + 22
    if (lx + lw > RIGHT) {
      lx = LEFT
      ly += 34
    }
    ctx.fillStyle = s.color
    ctx.fillRect(lx, ly - 15, 15, 15)
    ctx.fillStyle = INK
    ctx.fillText(label, lx + 22, ly)
    lx += lw + 22
  })
  const top = ly + 34

  const { cols, cellW, cellH } = layout(items.length, top)
  const fontSize = Math.max(13, Math.min(22, cellW / 10))
  const labelH = fontSize * 1.8
  await Promise.all(
    items.map(async (w, i) => {
      const col = i % cols,
        row = Math.floor(i / cols)
      const x0 = LEFT + col * cellW,
        y0 = top + row * cellH
      const boxW = cellW - 14,
        boxH = cellH - labelH - 10
      const cx = x0 + cellW / 2,
        cy = y0 + 4 + boxH / 2
      let drawn = false
      for (const src of imageCandidates(w)) {
        try {
          const img = await loadImage(src)
          const s = Math.min(boxW / img.width, boxH / img.height)
          // 下揃えで置く（台に載っているように）
          ctx.drawImage(img, cx - (img.width * s) / 2, y0 + 4 + boxH - img.height * s, img.width * s, img.height * s)
          drawn = true
          break
        } catch {
          /* 次の候補へ */
        }
      }
      if (!drawn) tag(ctx, w, cx, cy, boxW, boxH)
      if (favorites.includes(w.id)) seal(ctx, x0 + cellW - 18, y0 + 14, Math.max(20, Math.min(34, cellW / 6)))
      ctx.fillStyle = INK
      ctx.font = `700 ${fontSize}px ${JP}`
      ctx.fillText(ellipsize(ctx, w.title, cellW - 10), x0 + 5, y0 + 4 + boxH + fontSize * 1.35)
    }),
  )
  ctx.font = `500 20px ${JP}`
  ctx.fillStyle = INK
  ctx.fillText("慶應義塾ミュージアム・コモンズ（KeMCo）", LEFT, H - 66)
  return canvas.toDataURL("image/png")
}
