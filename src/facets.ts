import type { Work } from "./data"

// 展示作品どうしの「本質的な共通点」
// 根拠は作品リストに書かれていること（作者・所管・材質技法・員数・作品名の語）だけにする。
// 新しい共通点を足すときも、作品名や材質に書かれている語で判定できるものに限る。

export type Facet = { key: string; label: string }

const COLLECTIONS: [string, string][] = [
  ["センチュリー赤尾", "センチュリー赤尾コレクション"],
  ["ボン浮世絵", "ボン浮世絵コレクション"],
  ["小山内演劇絵葉書", "小山内演劇絵葉書"],
  ["荒俣宏旧蔵", "荒俣宏旧蔵 博物誌コレクション"],
  ["西洋中世写本", "西洋中世写本コレクション"],
  ["富士川文庫", "富士川文庫（古医書コレクション）"],
  ["斯道文庫", "斯道文庫"],
  ["福澤研究センター", "福澤研究センター"],
]

// 技法・形式（材質技法・員数・寸法の語）
const FORMS: [RegExp, string][] = [
  [/錦絵/, "錦絵"],
  [/羊皮紙/, "羊皮紙"],
  [/ポストカード|絵葉書/, "絵葉書"],
  [/一幅|軸寸/, "掛軸"],
]

// 主題（作品名の語）
const SUBJECTS: [RegExp, string][] = [
  [/鏡$/, "鏡"],
  [/Book of Hours|時禱書/, "時禱書"],
  [/Bible|Biblia/, "聖書"],
  [/暦|Calendar/, "暦"],
  [/羊飼い/, "羊飼い"],
  [/十二支/, "十二支"],
  [/イソップ|伊曾保/, "イソップ物語"],
  [/青い鳥/, "青い鳥"],
  [/博物誌|哺乳類|Säugethiere|動物奇態|四足獣/, "動物の博物誌・図譜"],
  [/本草/, "本草書"],
  [/料理|飲膳|cury|菓子/, "料理・食の書"],
  [/燔犠大踏鑑/, "燔犠大踏鑑"],
  [/ヒツジ中足骨|ヒツジの頭/, "ヒツジの骨"],
]

// 作者名：（筆）（版元）などの役割表記を除いた最初の名前
function artistName(w: Work) {
  const a = (w.artist || "").replace(/^著者：/, "")
  const first = a.split(/[、,;]|\s{2,}/)[0]
  return first.replace(/[（(][^）)]*[）)]/g, "").trim()
}

export function facetsOf(w: Work): Facet[] {
  const out: Facet[] = []
  const artist = artistName(w)
  if (artist.length >= 2) out.push({ key: `a:${artist}`, label: `同じ作者：${artist}` })
  const col = COLLECTIONS.find(([k]) => w.owner?.includes(k))
  if (col) out.push({ key: `c:${col[1]}`, label: `同じコレクション：${col[1]}` })
  const formText = `${w.material ?? ""} ${w.quantity ?? ""} ${w.size ?? ""}`
  FORMS.forEach(([re, label]) => re.test(formText) && out.push({ key: `f:${label}`, label: `同じ技法・形式：${label}` }))
  SUBJECTS.forEach(([re, label]) => re.test(w.title) && out.push({ key: `s:${label}`, label: `どちらも「${label}」` }))
  return out
}
