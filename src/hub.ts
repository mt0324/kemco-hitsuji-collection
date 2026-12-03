import type { Work } from "./data"

// 作品詳細の「Keio Object Hubで広げる」
// 作品の本質（同じ作者・同じコレクション・同じ技法や形式）でつながる資料を、Object Hubの検索で探す。
// つながりの根拠は、Object Hubの作品ページが自ら載せているリンクと、作品リストの記載だけにする。

export type HubLink = { kind: string; label: string; url: string }

const SEARCH = "https://objecthub.keio.ac.jp/ja/search"
const byKeyword = (q: string) => `${SEARCH}?q=${encodeURIComponent(q)}`
const byCollection = (name: string) => `${SEARCH}?q=&index=obj&filter=${encodeURIComponent(`collection-${name}`)}`

// Object Hubのコレクション名（作品ページのリンクに出ている表記）。作品リストの「所管」に含まれる語 → コレクション名
const COLLECTIONS: [string, string][] = [
  ["センチュリー赤尾", "センチュリー赤尾コレクション"],
  ["ボン浮世絵", "ボン浮世絵コレクション"],
  ["漢籍コレクション", "漢籍コレクション"],
  ["小山内演劇絵葉書", "小山内演劇絵葉書"],
  ["荒俣宏旧蔵", "荒俣宏旧蔵　博物誌コレクション"],
  ["西洋中世写本", "西洋中世写本コレクション"],
  ["富士川文庫", "富士川文庫（古医書コレクション）"],
]

// Object Hubの作品ページで、作者として検索リンクが張られている名前（2026-12-03に各ページで確認）
const ARTISTS: Record<string, string> = {
  H3: "歌川広重（三代）",
  H4: "歌川芳艶",
  H5: "歌川芳盛",
  H9: "遼釈行均 編",
  H13: "安達吟光",
  H14: "メーテルリンク",
  H15: "メーテルリンク",
  H24: "〔清〕徐鼎",
  H28: "Jardine",
  H29: "Donovan",
  H56: "豊原国周",
}

// Object Hub上のコレクションが作品リストの所管と違う作品
const COLLECTION_OVERRIDE: Record<string, string> = {
  H49: "インキュナブラコレクション",
}

// 技法・形式：作品リストの材質技法・作品名にある語
const FORMS: [RegExp, string][] = [
  [/錦絵/, "錦絵"],
  [/羊皮紙/, "羊皮紙"],
  [/鏡$/, "鏡"],
]

export function hubLinks(work: Work): HubLink[] {
  const links: HubLink[] = []
  const artist = ARTISTS[work.id]
  if (artist) links.push({ kind: "同じ作者", label: artist, url: byKeyword(artist) })
  const collection =
    COLLECTION_OVERRIDE[work.id] ?? COLLECTIONS.find(([key]) => work.owner?.includes(key))?.[1]
  if (collection) links.push({ kind: "同じコレクション", label: collection.replace("　", " "), url: byCollection(collection) })
  FORMS.forEach(([re, word]) => {
    if (re.test(work.material ?? "") || re.test(work.title)) links.push({ kind: "同じ技法・形式", label: word, url: byKeyword(word) })
  })
  return links
}
