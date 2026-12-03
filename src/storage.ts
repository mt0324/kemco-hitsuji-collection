import { workById } from "./data"

export const STORAGE_KEY = "kemco-hitsuji-v1"
export type Saved = { ids: string[]; favorites: string[]; date: string; started: boolean }

const clean = (list: unknown): string[] =>
  Array.isArray(list)
    ? [...new Set(list.filter((v): v is string => typeof v === "string" && !!workById(v)).map((v) => workById(v)!.id))]
    : []

export function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null
  try {
    const v = JSON.parse(raw)
    const ids = clean(v.ids)
    return {
      ids,
      favorites: clean(v.favorites).filter((id) => ids.includes(id)),
      date: typeof v.date === "string" ? v.date : "",
      started: !!v.started || ids.length > 0,
    }
  } catch {
    return null
  }
}

export function load(): Saved | null {
  try {
    return parseSaved(localStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function save(data: Saved) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    /* プライベートブラウズ等で保存できない場合は無視 */
  }
}

export function clear() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* noop */
  }
}

export const today = () =>
  new Date()
    .toLocaleDateString("ja-JP", { year: "numeric", month: "2-digit", day: "2-digit" })
    .replace(/\//g, ".")
