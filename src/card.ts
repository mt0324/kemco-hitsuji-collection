import { imageCandidates, sectionOf, sections, workById, type Work } from "./data"

// 保存用の画像：雑誌の表紙のような「わたしのひつじ」
// 集めた作品が、羊の毛（もこもこ）の中に詰まっている。地の色は、いちばん多く集めたセクションの色。
// 1080×1350（スマホやSNSでそのまま見やすい縦長）

const W = 1080,
  H = 1350,
  M = 64 // 余白
const JP = '"Zen Kaku Gothic New", "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP", sans-serif'
const LATIN = `"Archivo", ${JP}`
const MONO = '"IBM Plex Mono", ui-monospace, monospace'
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

// 決まった乱数（同じコレクションなら毎回同じ絵になる）
function rand(seed: string) {
  let h = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261) || 1
  return () => {
    h ^= h << 13
    h ^= h >>> 17
    h ^= h << 5
    return ((h >>> 0) % 10000) / 10000
  }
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

// 画像のない作品の札
function tag(ctx: CanvasRenderingContext2D, w: Work, h: number) {
  const s = sectionOf(w)
  const tw = h * 0.74
  ctx.fillStyle = s.color
  ctx.fillRect(-tw / 2, -h / 2, tw, h)
  ctx.fillStyle = s.ink
  ctx.font = `800 ${Math.round(h * 0.26)}px ${LATIN}`
  ctx.textBaseline = "top"
  ctx.fillText(w.id, -tw / 2 + tw * 0.09, -h / 2 + h * 0.08)
  ctx.textBaseline = "alphabetic"
}

// ---- 羊 ---------------------------------------------------------------
type Sheep = { cx: number; cy: number; rx: number; ry: number }
type Circle = [number, number, number]

// 毛のもこもこ：楕円のまわりに円を並べたかたち
function woolCircles({ cx, cy, rx, ry }: Sheep): Circle[] {
  const circles: Circle[] = [
    [cx, cy, ry * 0.95],
    [cx - rx * 0.4, cy, ry * 0.85],
    [cx + rx * 0.4, cy, ry * 0.85],
  ]
  const n = 18
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2
    const r = (i % 2 ? 0.26 : 0.32) * ry
    circles.push([cx + Math.cos(t) * (rx - r * 0.6), cy + Math.sin(t) * (ry - r * 0.6), r])
  }
  return circles
}

function pathCircles(ctx: CanvasRenderingContext2D, circles: Circle[], grow = 0) {
  ctx.beginPath()
  circles.forEach(([x, y, r]) => {
    ctx.moveTo(x + r + grow, y)
    ctx.arc(x, y, r + grow, 0, Math.PI * 2)
  })
}

function legs(ctx: CanvasRenderingContext2D, { cx, cy, rx, ry }: Sheep) {
  ctx.fillStyle = INK
  ;[-0.55, -0.22, 0.22, 0.55].forEach((k, i) => {
    ctx.beginPath()
    ctx.roundRect(cx + rx * k - 15, cy + ry * 0.55, 30, ry * (i % 2 ? 0.72 : 0.8), 15)
    ctx.fill()
  })
}

function head(ctx: CanvasRenderingContext2D, { cx, cy, rx, ry }: Sheep, cheek: string) {
  ctx.save()
  ctx.translate(cx - rx * 0.98, cy - ry * 0.32)
  ctx.rotate(-0.12)
  ctx.fillStyle = INK
  // 耳
  ;[-1, 1].forEach((d) => {
    ctx.save()
    ctx.rotate(d * 1.0)
    ctx.beginPath()
    ctx.ellipse(0, -ry * 0.5, ry * 0.12, ry * 0.3, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })
  // 顔
  ctx.beginPath()
  ctx.ellipse(0, 0, ry * 0.42, ry * 0.52, 0, 0, Math.PI * 2)
  ctx.fill()
  // 頭の毛
  const tuft: Circle[] = [
    [-ry * 0.2, -ry * 0.48, ry * 0.17],
    [0, -ry * 0.57, ry * 0.19],
    [ry * 0.2, -ry * 0.48, ry * 0.17],
  ]
  pathCircles(ctx, tuft, 6)
  ctx.fill()
  ctx.fillStyle = "#fff"
  pathCircles(ctx, tuft)
  ctx.fill()
  // 目とほお
  ;[-1, 1].forEach((d) => {
    ctx.fillStyle = "#fff"
    ctx.beginPath()
    ctx.arc(d * ry * 0.17, -ry * 0.04, ry * 0.085, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(d * ry * 0.17 - ry * 0.02, -ry * 0.03, ry * 0.045, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = cheek
    ctx.beginPath()
    ctx.ellipse(d * ry * 0.25, ry * 0.2, ry * 0.07, ry * 0.045, 0, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.restore()
}

// 集めた作品を毛の中に詰める
async function woolCollage(ctx: CanvasRenderingContext2D, items: Work[], favorites: string[], sheep: Sheep, rnd: () => number) {
  const circles = woolCircles(sheep)
  ctx.fillStyle = INK
  pathCircles(ctx, circles, 6)
  ctx.fill()
  ctx.fillStyle = "#fff"
  pathCircles(ctx, circles)
  ctx.fill()
  ctx.save()
  pathCircles(ctx, circles)
  ctx.clip()
  const n = Math.max(items.length, 1)
  const bw = sheep.rx * 1.9,
    bh = sheep.ry * 1.8
  const cols = Math.max(1, Math.round(Math.sqrt((n * bw) / bh)))
  const rows = Math.ceil(n / cols)
  const cw = bw / cols,
    ch = bh / rows
  // 先に画像をすべて読み込んでから、順に描く（描画の途中で待たない）
  const images = await Promise.all(
    items.map(async (w) => {
      for (const src of imageCandidates(w)) {
        try {
          return await loadImage(src)
        } catch {
          /* 次の候補へ */
        }
      }
      return null
    }),
  )
  // お気に入りは少し大きく、最後（いちばん上）に描く
  const order = items.map((_, i) => i).sort((a, b) => Number(favorites.includes(items[a].id)) - Number(favorites.includes(items[b].id)))
  const pos = items.map(() => [rnd(), rnd(), rnd()])
  order.forEach((i) => {
    const w = items[i]
    const [r1, r2, r3] = pos[i]
    const col = i % cols,
      row = Math.floor(i / cols)
    const shift = row % 2 ? cw * 0.25 : -cw * 0.1
    const x = sheep.cx - bw / 2 + cw * (col + 0.5) + shift + (r1 - 0.5) * cw * 0.12
    const y = sheep.cy - bh / 2 + ch * (row + 0.5) + (r2 - 0.5) * ch * 0.12
    const box = Math.min(cw, ch) * (favorites.includes(w.id) ? 1.45 : 1.12)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((r3 - 0.5) * 0.4)
    const img = images[i]
    if (img) {
      const s = Math.min(box / img.width, box / img.height)
      ctx.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s)
    } else tag(ctx, w, box * 0.9)
    if (favorites.includes(w.id)) seal(ctx, box * 0.36, -box * 0.36, Math.max(22, box * 0.24))
    ctx.restore()
  })
  ctx.restore()
}

// 飾りのバーコード（読み取れるものではない）
function barcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: string) {
  const rnd = rand(seed)
  ctx.fillStyle = "#fff"
  ctx.fillRect(x - 12, y - 12, w + 24, h + 46)
  ctx.fillStyle = INK
  let px = x
  while (px < x + w) {
    const bw = 1 + Math.floor(rnd() * 4)
    if (rnd() > 0.3) ctx.fillRect(px, y, Math.min(bw, x + w - px), h)
    px += bw + 1 + Math.floor(rnd() * 3)
  }
  ctx.font = `500 15px ${MONO}`
  ctx.fillText("KeMCo-2027-HITSUJI", x, y + h + 23)
}

function clip(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text
  let t = text
  while (t.length > 1 && ctx.measureText(t + "…").width > max) t = t.slice(0, -1)
  return t + "…"
}

export async function renderCard(ids: string[], favorites: string[], date: string) {
  const items = ids.map((id) => workById(id)!).filter(Boolean)
  await Promise.all(
    ['800 100px "Archivo"', '900 40px "Zen Kaku Gothic New"', '700 20px "Zen Kaku Gothic New"', '500 16px "IBM Plex Mono"'].map((f) =>
      document.fonts.load(f).catch(() => null),
    ),
  )
  await document.fonts.ready
  const canvas = document.createElement("canvas")
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext("2d")!

  // 地の色：いちばん多く集めたセクション
  const counts = sections.map((s) => ({ ...s, n: items.filter((w) => w.section === s.id).length }))
  const top = [...counts].sort((a, b) => b.n - a.n)[0]
  const main = top.n ? top : { ...sections[0], n: 0 }
  const ink = main.ink
  const cheek = main.id === "life" ? "#ffffff" : "#FF6FAE"
  ctx.fillStyle = main.color
  ctx.fillRect(0, 0, W, H)

  // 上の帯
  ctx.fillStyle = ink
  ctx.font = `700 22px ${LATIN}`
  ctx.fillText("KeMCo NEW YEAR EXHIBITION 2027", M, 84)
  ctx.textAlign = "right"
  ctx.font = `500 22px ${MONO}`
  ctx.fillText(date, W - M, 84)
  ctx.textAlign = "left"
  ctx.fillRect(M, 102, W - M * 2, 4)

  // 題字（横幅いっぱい）
  ctx.font = `800 236px ${LATIN}`
  const title = "HITSUJI"
  const tw = ctx.measureText(title).width
  ctx.save()
  ctx.translate(M, 318)
  ctx.scale((W - M * 2) / tw, 1)
  ctx.fillText(title, 0, 0)
  ctx.restore()
  ctx.fillRect(M, 342, W - M * 2, 2)

  // 見出しと点数
  ctx.font = `900 46px ${JP}`
  ctx.fillText("ひつじ展で", M, 424)
  ctx.fillText("出会った作品", M, 482)
  ctx.textAlign = "right"
  ctx.font = `900 36px ${JP}`
  const unitW = ctx.measureText("点").width
  ctx.fillText("点", W - M, 484)
  ctx.font = `800 156px ${LATIN}`
  ctx.fillText(String(items.length), W - M - unitW - 4, 484)
  ctx.textAlign = "left"
  if (favorites.length) {
    ctx.font = `700 26px ${JP}`
    const ft = `お気に入り ${favorites.length}点`
    const fw = ctx.measureText(ft).width
    seal(ctx, W - M - fw - 28, 520, 34)
    ctx.textAlign = "right"
    ctx.fillText(ft, W - M, 529)
    ctx.textAlign = "left"
  }

  // わたしのひつじ
  const sheep: Sheep = { cx: 620, cy: 800, rx: 300, ry: 190 }
  legs(ctx, sheep)
  await woolCollage(ctx, items, favorites, sheep, rand(ids.join(".") || "empty"))
  head(ctx, sheep, cheek)
  // 吹き出し
  ctx.fillStyle = "#fff"
  ctx.strokeStyle = INK
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(M, 568, 236, 60, 30)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(M + 150, 626)
  ctx.lineTo(M + 186, 672)
  ctx.lineTo(M + 186, 626)
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(M + 150, 627.5)
  ctx.lineTo(M + 186, 672)
  ctx.lineTo(M + 186, 627.5)
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.font = `700 25px ${JP}`
  ctx.fillText("わたしのひつじ", M + 30, 607)
  barcode(ctx, M + 12, 948, 190, 46, ids.join(".") || "empty")

  // 下：IN THIS ISSUE（集めた作品の目次）と SECTIONS（内訳）
  const by = 1080
  ctx.fillStyle = ink
  ctx.fillRect(M, by, W - M * 2, 4)
  ctx.font = `800 22px ${LATIN}`
  ctx.fillText("IN THIS ISSUE", M, by + 42)
  items.slice(0, 8).forEach((w, i) => {
    const x = M + Math.floor(i / 4) * 320,
      y = by + 80 + (i % 4) * 32
    ctx.font = `500 16px ${MONO}`
    ctx.fillText(w.id, x, y)
    ctx.font = `700 19px ${JP}`
    ctx.fillText(clip(ctx, w.title.replace(/[『』「」]/g, ""), 245), x + 52, y)
  })
  if (items.length > 8) {
    ctx.font = `700 19px ${JP}`
    ctx.fillText(`ほか ${items.length - 8}点`, M + 320 + 52, by + 80 + 4 * 32)
  }
  const sx = W - M - 270
  let sy = by + 42
  ctx.font = `800 22px ${LATIN}`
  ctx.fillText("SECTIONS", sx, sy)
  counts
    .filter((s) => s.n)
    .forEach((s) => {
      sy += 31
      ctx.fillStyle = "#fff"
      ctx.fillRect(sx, sy - 18, 20, 20)
      ctx.fillStyle = s.color
      ctx.fillRect(sx + 4, sy - 14, 12, 12)
      ctx.fillStyle = ink
      ctx.font = `700 19px ${JP}`
      ctx.fillText(s.name, sx + 30, sy)
      ctx.textAlign = "right"
      ctx.font = `800 21px ${LATIN}`
      ctx.fillText(String(s.n), W - M, sy)
      ctx.textAlign = "left"
    })

  ctx.fillStyle = ink
  ctx.font = `500 18px ${JP}`
  ctx.fillText("慶應義塾ミュージアム・コモンズ（KeMCo）", M, H - 36)
  return canvas.toDataURL("image/png")
}
