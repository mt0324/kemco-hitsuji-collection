import { useEffect, useMemo, useState } from "react"
import { Artwork, Brand, CollectionField, EmptyCollection, Modal, Seal, SectionMark, WorkDescription } from "./components"
import { relatedWorks, sections, workById, works, type Work } from "./data"
import { STORAGE_KEY, clear, load, parseSaved, save, today } from "./storage"
import { renderCard, type CardRatio, type CardStyle } from "./card"
import { hubLinks } from "./hub"

type Page = "landing" | "collection" | "favorites" | "detail" | "summary"
type Overlay = "about" | "scan" | "end" | "reset" | null

const params = new URLSearchParams(location.search)
const DEV = params.get("dev") === "1"

// 共有URL（?collection=H2.H13&stars=H2&date=2027.01.10）から読み取る
function sharedCollection() {
  const parse = (key: string) => [
    ...new Set(
      (params.get(key) || "")
        .split(".")
        .map((v) => workById(v)?.id)
        .filter((v): v is string => !!v),
    ),
  ]
  const ids = parse("collection")
  const date = params.get("date") || ""
  return {
    ids,
    favorites: parse("stars").filter((id) => ids.includes(id)),
    date: /^\d{4}\.\d{2}\.\d{2}$/.test(date) ? date : "",
  }
}

// URLからクエリを消す（?dev=1 は残す）。リロードでNFCの二重追加を防ぐ
function cleanUrl() {
  const url = new URL(location.href)
  url.search = DEV ? "?dev=1" : ""
  history.replaceState(history.state, "", url.href)
}

// Object Hub由来の画像の出典（CC BY / デジタルコレクションの利用条件による表示）
function ImageCredit({ work }: { work: Work }) {
  if (!work.imageCredit) return null
  return (
    <p className="image-credit">
      画像：{work.imageCredit}
      {work.imageLicense && work.imageLicense !== "要確認" ? `（${work.imageLicense}）` : ""}
      {work.hubUrl && (
        <>
          {" "}
          <a href={work.hubUrl} target="_blank" rel="noreferrer">
            出典
          </a>
        </>
      )}
    </p>
  )
}

export default function App() {
  const shared = useMemo(sharedCollection, [])
  const sharedView = shared.ids.length > 0
  const saved = useMemo(() => (sharedView ? null : load()), [sharedView])
  const nfcParam = useMemo(() => params.get("w")?.trim().toUpperCase() || null, [])

  const [ids, setIds] = useState<string[]>(sharedView ? shared.ids : saved?.ids || [])
  const [favorites, setFavorites] = useState<string[]>(
    sharedView ? shared.favorites : saved?.favorites || [],
  )
  const [visitDate, setVisitDate] = useState(
    (sharedView ? shared.date : saved?.date) || today(),
  )
  const [started, setStarted] = useState(sharedView || !!saved?.started || !!nfcParam)
  const [page, setPage] = useState<Page>(
    sharedView ? "summary" : nfcParam || saved?.started ? "collection" : "landing",
  )
  const [settled, setSettled] = useState<string[]>(() => saved?.ids || [])
  const [fieldKey, setFieldKey] = useState(0)
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [hint, setHint] = useState<Work | null>(null)
  const [selected, setSelected] = useState(works[0].id)
  const [returnTo, setReturnTo] = useState<Page>("collection")
  const [view, setView] = useState<"pile" | "grid">("pile")
  const [toast, setToast] = useState("")
  const [saving, setSaving] = useState(false)
  const [shareFallback, setShareFallback] = useState("")
  const [tagError, setTagError] = useState("")
  const [card, setCard] = useState<{ url: string; blob: Blob | null } | null>(null)
  const [cardStyle, setCardStyle] = useState<CardStyle>("sheep")
  const [cardRatio, setCardRatio] = useState<CardRatio>("3:4")
  const [saveHelp, setSaveHelp] = useState(false)

  // 保存（共有URLを見ているときは保存しない）
  useEffect(() => {
    if (sharedView || !started) return
    save({ ids, favorites, date: visitDate, started })
  }, [ids, favorites, visitDate, started, sharedView])

  // 別のタブ（NFCで新しく開いたタブなど）で更新されたら同期する
  useEffect(() => {
    if (sharedView) return
    const sync = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return
      const next = parseSaved(e.newValue)
      setIds(next?.ids || [])
      setFavorites(next?.favorites || [])
      if (next?.date) setVisitDate(next.date)
      if (next?.started) setStarted(true)
    }
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [sharedView])

  // NFC：?w=H12 で開かれたとき
  useEffect(() => {
    if (sharedView || !nfcParam) return
    cleanUrl()
    const work = workById(nfcParam)
    if (!work) {
      setTagError(nfcParam)
      return
    }
    // 集め済みの作品でも、まず出会いの画面を出す（追加済みと表示）
    setHint(work)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // まとめ画面を開いたら、保存用の画像をつくって見本として表示する
  useEffect(() => {
    if (page !== "summary" || !ids.length) return
    let alive = true
    setCard(null)
    renderCard(ids, favorites, visitDate, cardStyle, cardRatio)
      .then((c) => alive && setCard(c))
      .catch(() => null)
    return () => {
      alive = false
    }
  }, [page, ids, favorites, visitDate, cardStyle, cardRatio])

  // ブラウザーの「戻る」でも画面を戻れるようにする（画面の移動ごとに履歴を積む）
  useEffect(() => {
    history.replaceState({ nav: { page, selected, returnTo, depth: 0 } }, "")
    const onPop = (e: PopStateEvent) => {
      const nav = e.state?.nav
      setOverlay(null)
      setHint(null)
      if (!nav) return
      setPage(nav.page)
      if (nav.selected) setSelected(nav.selected)
      if (nav.returnTo) setReturnTo(nav.returnTo)
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(""), 3200)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [page, selected])

  const go = (next: Page, nav: { selected?: string; returnTo?: Page } = {}) => {
    setOverlay(null)
    const depth = (history.state?.nav?.depth ?? 0) + 1
    if (next !== page || nav.selected !== undefined)
      history.pushState({ nav: { page: next, selected: nav.selected ?? selected, returnTo: nav.returnTo ?? returnTo, depth } }, "")
    setPage(next)
  }
  // 画面上の「← もどる」：アプリ内の履歴があればブラウザーの戻ると同じ動き
  const back = (fallback: Page) => {
    if ((history.state?.nav?.depth ?? 0) > 0) history.back()
    else go(fallback)
  }
  const begin = () => {
    if (sharedView) {
      location.href = location.pathname + (DEV ? "?dev=1" : "")
      return
    }
    setStarted(true)
    go("collection")
  }
  const favorite = (id: string) => {
    setToast(favorites.includes(id) ? "お気に入りを解除" : "お気に入りに追加")
    setFavorites((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]))
  }
  const openWork = (id: string, from?: Page) => {
    const rt = from || (page === "detail" ? returnTo : page)
    setReturnTo(rt)
    setSelected(id)
    go("detail", { selected: id, returnTo: rt })
  }
  const collect = () => {
    if (!hint) return
    if (!ids.includes(hint.id)) setIds((prev) => (prev.includes(hint.id) ? prev : [...prev, hint.id]))
    setHint(null)
    setView("pile")
    setStarted(true)
    go("collection")
    setToast("コレクションに追加しました")
  }
  const reset = () => {
    clear()
    setIds([])
    setFavorites([])
    setSettled([])
    setFieldKey((k) => k + 1)
    setVisitDate(today())
    setOverlay(null)
    setPage("collection")
    setToast("記録をリセットしました")
  }
  const shareUrl = () => {
    const url = new URL(location.origin + location.pathname)
    url.searchParams.set("collection", ids.join("."))
    url.searchParams.set("date", visitDate)
    if (favorites.length) url.searchParams.set("stars", favorites.join("."))
    return url.href
  }
  const share = async () => {
    const href = shareUrl()
    try {
      if (navigator.share)
        await navigator.share({
          title: "今日のコレクション",
          text: `KeMCo ひつじ展で出会った${ids.length}点のコレクション`,
          url: href,
        })
      else {
        await navigator.clipboard.writeText(href)
        setToast("URLをコピーしました")
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setShareFallback(href)
    }
  }
  // 画像の保存：スマホでは共有シートを開き、「画像を保存」で写真アプリに入れられる。
  // 共有シートが使えない端末（パソコンなど）ではダウンロードして、保存先を案内する。
  const saveImage = async () => {
    setSaving(true)
    try {
      const c = card || (await renderCard(ids, favorites, visitDate, cardStyle, cardRatio))
      const file = c.blob ? new File([c.blob], `KeMCo-hitsuji-${visitDate.replace(/\./g, "")}.png`, { type: "image/png" }) : null
      if (file && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: "ひつじ展で出会った作品" })
        } catch (e) {
          if (!(e instanceof DOMException && e.name === "AbortError")) setSaveHelp(true)
        }
      } else {
        const link = document.createElement("a")
        link.href = c.url
        link.download = file?.name || "KeMCo-hitsuji.png"
        link.click()
        setSaveHelp(true)
      }
    } catch {
      setToast("画像の作成に失敗しました。もう一度お試しください。")
    } finally {
      setSaving(false)
    }
  }

  const current = workById(selected) || works[0]
  const collected = ids.map((id) => workById(id)!).filter(Boolean)
  const related = relatedWorks(current)
  const hub = hubLinks(current)
  const metadata = (
    [
      ["作者", current.artist],
      ["年代", current.date],
      ["素材", current.material],
      ["員数", current.quantity],
    ] as const
  ).filter(([, v]) => v?.trim())
  const heroWorks = ["H5", "H2", "H14", "H55", "H39"].map((id) => workById(id)!)
  const sectionCounts = sections
    .map((s) => ({ ...s, count: collected.filter((w) => w.section === s.id).length }))
    .filter((s) => s.count > 0)

  return (
    <div className={`app page-${page}`}>
      <header className="site-header">
        <Brand onClick={() => go("landing")} />
        <span className="header-title">ひつじ展</span>
        <button className="header-help" onClick={() => setOverlay("about")}>
          使い方
        </button>
      </header>

      {page === "landing" && (
        <main className="landing">
          <section className="hero">
            <p className="hero-kicker">KeMCo 新春展 2027</p>
            <h1 className="hero-title">ひつじ展</h1>
            <p className="hero-lead">
              出会った作品を、
              <br />
              わたしのコレクションに。
            </p>
            <div className="hero-visual" aria-hidden="true">
              {heroWorks.map((w, i) => (
                <div key={w.id} className={`hero-object hero-object-${i + 1}`}>
                  <Artwork work={w} />
                </div>
              ))}
            </div>
            <button className="primary hero-cta" onClick={begin}>
              <span>{started ? "コレクションにもどる" : "コレクションをはじめる"}</span>
              <span aria-hidden="true">→</span>
            </button>
          </section>
          <ol className="how-section" aria-label="体験の流れ">
            <li>
              <span className="how-no">1</span>
              <strong>かざす</strong>
              <span>気になる作品のNFCタグにスマートフォンをかざす</span>
            </li>
            <li>
              <span className="how-no">2</span>
              <strong>あつめる</strong>
              <span>問いを読んで、作品をコレクションに入れる</span>
            </li>
            <li>
              <span className="how-no">3</span>
              <strong>持ち帰る</strong>
              <span>集めた作品を画像やURLで残す</span>
            </li>
          </ol>
          <section className="section-index" aria-label="展示のセクション">
            <h2>6つのセクション</h2>
            <ul>
              {sections.map((s) => (
                <li key={s.id} style={{ ["--sec" as string]: s.color }}>
                  <i aria-hidden="true" />
                  <span className="section-no">{s.no}</span>
                  {s.name}
                </li>
              ))}
            </ul>
          </section>
          {DEV && <p className="dev-note">検証モード：コレクション画面の「作品を読み込む」でNFCを試せます</p>}
        </main>
      )}

      {started && !sharedView && (
        <main
          className={`collection-page content-page ${page !== "collection" ? "page-hidden" : ""}`}
          aria-hidden={page !== "collection"}
        >
          <div className="page-heading">
            <h1>わたしのコレクション</h1>
            <p className="count">
              <span className="count-num">{ids.length}</span>点
            </p>
          </div>
          <div className="view-toggle" role="group" aria-label="表示方法">
            <button className={view === "pile" ? "active" : ""} aria-pressed={view === "pile"} onClick={() => setView("pile")}>
              積む
            </button>
            <button className={view === "grid" ? "active" : ""} aria-pressed={view === "grid"} onClick={() => setView("grid")}>
              並べる
            </button>
          </div>
          <div className="collection-canvas">
            <div className={view === "pile" ? "" : "field-hidden"}>
              <CollectionField
                key={fieldKey}
                ids={ids}
                favorites={favorites}
                settled={settled}
                active={page === "collection" && view === "pile"}
                select={(id) => openWork(id)}
                favorite={favorite}
              />
            </div>
            {view === "grid" && (
              <div className="organized-collection">
                {ids.length ? (
                  collected.map((w) => (
                    <div key={w.id} className={`organized-work ${favorites.includes(w.id) ? "favorite-card" : ""}`}>
                      <button className="organized-main" onClick={() => openWork(w.id)}>
                        <span className="organized-image">
                          <Artwork work={w} />
                        </span>
                        <span className="organized-id">{w.id}</span>
                        <span className="organized-title">{w.title}</span>
                      </button>
                      <button
                        className="mini-fav"
                        aria-label={`${w.title}のお気に入りを切り替え`}
                        aria-pressed={favorites.includes(w.id)}
                        onClick={() => favorite(w.id)}
                      >
                        {favorites.includes(w.id) ? <Seal size={20} /> : <span className="seal-empty">好</span>}
                      </button>
                    </div>
                  ))
                ) : (
                  <EmptyCollection />
                )}
              </div>
            )}
          </div>
          {ids.length > 0 && ids.length < 3 && view === "pile" && (
            <p className="canvas-instructions">タップで詳細　長押しでお気に入り</p>
          )}
          <div className="scan-action">
            {DEV ? (
              <>
                <button className="primary" onClick={() => setOverlay("scan")}>
                  <span>作品を読み込む</span>
                  <span aria-hidden="true">→</span>
                </button>
                <span>検証用：NFCタグの読み取りをシミュレーション</span>
              </>
            ) : (
              ids.length > 0 && <span>作品のタグにかざすと、ここに加わります</span>
            )}
          </div>
        </main>
      )}

      {page === "favorites" && (
        <main className="content-page favorites-page">
          <div className="page-heading">
            <h1>お気に入り</h1>
            <p className="count">
              <span className="count-num">{favorites.length}</span>点
            </p>
          </div>
          {favorites.length ? (
            <div className="favorite-grid">
              {favorites.map((id) => {
                const w = workById(id)!
                return (
                  <article className="work-card" key={id}>
                    <button className="work-card-main" onClick={() => openWork(id)}>
                      <span className="work-card-image">
                        <Artwork work={w} />
                        <Seal size={24} className="card-seal" />
                      </span>
                      <span className="work-card-id">{w.id}</span>
                      <span className="work-card-title">{w.title}</span>
                    </button>
                    <button className="text-button" onClick={() => favorite(id)} aria-label={`${w.title}のお気に入りを解除`}>
                      解除
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="empty-state">
              コレクションの作品を長押しすると、
              <br />
              <Seal size={18} className="inline-seal" />
              の印がついてここに入ります
            </p>
          )}
        </main>
      )}

      {page === "detail" && (
        <main className="detail-page content-page">
          <button className="back-link" onClick={() => back(returnTo)}>
            ← {returnTo === "favorites" ? "お気に入り" : returnTo === "summary" ? "まとめ" : "コレクション"}
          </button>
          <div className="detail-layout">
            <div className="detail-art-panel">
              <Artwork work={current} />
              {favorites.includes(current.id) && <Seal size={34} className="detail-seal" />}
            </div>
            <div className="detail-info">
              <div className="detail-meta-top">
                <span className="work-id">{current.id}</span>
                <SectionMark work={current} />
              </div>
              <h1>{current.title}</h1>
              {current.titleEn && <p className="title-en">{current.titleEn}</p>}
              {metadata.length > 0 && (
                <table className="work-metadata" aria-label="作品情報">
                  <tbody>
                    {metadata.map(([label, value]) => (
                      <tr key={label}>
                        <th scope="row">{label}</th>
                        <td>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {!sharedView && ids.includes(current.id) && (
                <button
                  className={`secondary favorite-button ${favorites.includes(current.id) ? "selected" : ""}`}
                  onClick={() => favorite(current.id)}
                  aria-pressed={favorites.includes(current.id)}
                >
                  {favorites.includes(current.id) ? <Seal size={22} /> : <span className="seal-empty">好</span>}
                  {favorites.includes(current.id) ? "お気に入り（タップで解除）" : "お気に入りに追加"}
                </button>
              )}
              <WorkDescription key={current.id} text={current.description} />
              {current.hubUrl && (
                <a className="hub-link" href={current.hubUrl} target="_blank" rel="noreferrer">
                  Keio Object Hubで見る ↗
                </a>
              )}
              <ImageCredit work={current} />
            </div>
          </div>
          {related.length > 0 && (
            <section className="related-section">
              <h2>関連する作品</h2>
              <div className="related-grid">
                {related.map(({ work, reason }) => (
                  <button className="related-card" key={work.id} onClick={() => openWork(work.id)}>
                    <span className="related-image">
                      <Artwork work={work} />
                    </span>
                    {reason ? <span className="relation-tag">{reason}</span> : <SectionMark work={work} />}
                    <span className="related-title">{work.title}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {hub.length > 0 && (
            <section className="hub-section">
              <h2>Keio Object Hubで広げる</h2>
              <ul>
                {hub.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noreferrer">
                      <span className="hub-kind">{l.kind}</span>
                      <span className="hub-label">{l.label}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      )}

      {page === "summary" && (
        <main className="summary-page content-page">
          <button className="back-link" onClick={() => (sharedView ? begin() : back("collection"))}>
            ← {sharedView ? "自分のコレクションへ" : "鑑賞をつづける"}
          </button>
          {ids.length > 0 && (
            <>
              <div className="card-options">
                <div className="view-toggle" role="group" aria-label="画像のデザイン">
                  {(
                    [
                      ["sheep", "ひつじ"],
                      ["list", "一覧"],
                    ] as const
                  ).map(([k, label]) => (
                    <button key={k} className={cardStyle === k ? "active" : ""} aria-pressed={cardStyle === k} onClick={() => setCardStyle(k)}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="view-toggle" role="group" aria-label="画像の縦横比">
                  {(["3:4", "9:16"] as const).map((k) => (
                    <button key={k} className={cardRatio === k ? "active" : ""} aria-pressed={cardRatio === k} onClick={() => setCardRatio(k)}>
                      {k}
                    </button>
                  ))}
                </div>
              </div>
              <figure className={`card-preview ratio-${cardRatio === "9:16" ? "916" : "34"}`}>
                {card ? <img src={card.url} alt="保存される画像の見本" /> : <span>画像をつくっています…</span>}
              </figure>
          <div className="summary-actions">
              <button className="primary" onClick={saveImage} disabled={saving || !ids.length}>
                <span>{saving ? "画像を準備中…" : "画像を保存"}</span>
                <span aria-hidden="true">↓</span>
              </button>
              <button className="secondary" onClick={share} disabled={!ids.length}>
                <span>URLで共有</span>
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            </>
          )}
          <section className="souvenir-card">
            <div className="souvenir-head">
              <div>
                <p className="souvenir-kicker">KeMCo 新春展 2027</p>
                <h1>ひつじ展で出会った作品</h1>
              </div>
              <div className="souvenir-meta">
                <time dateTime={visitDate.replace(/\./g, "-")}>{visitDate}</time>
                <span>
                  <b>{ids.length}</b>点　<Seal size={15} className="inline-seal" />
                  <b>{favorites.length}</b>点
                </span>
              </div>
            </div>
            {sectionCounts.length > 0 && (
              <div className="section-bar" aria-label="セクションごとの点数">
                <div className="section-bar-track">
                  {sectionCounts.map((s) => (
                    <span key={s.id} style={{ flex: s.count, background: s.color }} />
                  ))}
                </div>
                <ul>
                  {sectionCounts.map((s) => (
                    <li key={s.id} style={{ ["--sec" as string]: s.color }}>
                      <i aria-hidden="true" />
                      {s.name} <b>{s.count}</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="souvenir-art-grid">
              {collected.map((w) => (
                <button
                  key={w.id}
                  className={favorites.includes(w.id) ? "souvenir-favorite" : ""}
                  aria-label={`${w.title}${favorites.includes(w.id) ? "・お気に入り" : ""}`}
                  onClick={() => openWork(w.id)}
                >
                  <span className="souvenir-image">
                    <Artwork work={w} />
                    {favorites.includes(w.id) && <Seal size={18} className="card-seal" />}
                  </span>
                  <span className="souvenir-title">{w.title}</span>
                </button>
              ))}
            </div>
          </section>
          <a className="explore-link" href="https://objecthub.keio.ac.jp/ja" target="_blank" rel="noreferrer">
            Keio Object Hubでほかの資料を探す ↗
          </a>
          {!sharedView && (
            <button className="reset-link" onClick={() => setOverlay("reset")}>
              記録をリセット
            </button>
          )}
        </main>
      )}

      {started && !sharedView && page !== "landing" && page !== "summary" && (
        <nav className="bottom-nav" aria-label="メインメニュー">
          <button className={page === "collection" ? "active" : ""} onClick={() => go("collection")}>
            コレクション
            <small>{ids.length}</small>
          </button>
          <button className={page === "favorites" ? "active" : ""} onClick={() => go("favorites")}>
            お気に入り
            <small>{favorites.length}</small>
          </button>
          <button className="nav-end" onClick={() => setOverlay("end")}>
            鑑賞を終える
          </button>
        </nav>
      )}
      {(page === "landing" || page === "summary") && (
        <footer className="site-footer">慶應義塾ミュージアム・コモンズ（KeMCo）</footer>
      )}

      {overlay === "about" && (
        <Modal close={() => setOverlay(null)} label="使い方">
          <h2>使い方</h2>
          <dl className="about-list">
            <dt>作品を集める</dt>
            <dd>スマートフォンの画面をオンにして、端末の上部か背面を作品のNFCタグに近づけます。表示された通知をタップしてください。</dd>
            <dt>お気に入り</dt>
            <dd>コレクションの作品を長押しすると、朱の印がつきます。</dd>
            <dt>記録</dt>
            <dd>記録はこの端末のブラウザーに保存されます。</dd>
          </dl>
          {DEV && <p className="dev-note">検証モード：「作品を読み込む」でNFC読み取りをシミュレーションできます。</p>}
          <button className="primary full-width" onClick={() => setOverlay(null)}>
            <span>閉じる</span>
          </button>
        </Modal>
      )}
      {overlay === "scan" && DEV && (
        <Modal close={() => setOverlay(null)} label="作品を読み込む" className="scan-modal">
          <h2>読み込む作品を選ぶ</h2>
          {sections.map((s) => (
            <section key={s.id} className="scan-section">
              <h3 style={{ ["--sec" as string]: s.color }}>
                <i aria-hidden="true" />
                <span className="section-no">{s.no}</span>
                {s.name}
              </h3>
              <div className="scan-grid">
                {works
                  .filter((w) => w.section === s.id)
                  .map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        setOverlay(null)
                        setHint(w)
                      }}
                      className={ids.includes(w.id) ? "already-collected" : ""}
                    >
                      <span className="scan-image">
                        <Artwork work={w} />
                      </span>
                      <span className="scan-label">
                        <b>{w.id}</b>
                        {ids.includes(w.id) ? " 収集済み" : ""}
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </Modal>
      )}
      {hint && (
        <Modal close={() => setHint(null)} label="作品との出会い" className="hint-modal">
          {ids.includes(hint.id) && <p className="hint-status">コレクションに追加済み</p>}
          <div className="hint-image">
            <Artwork work={hint} />
          </div>
          <div className="detail-meta-top">
            <span className="work-id">{hint.id}</span>
            <SectionMark work={hint} />
          </div>
          <h2 className="hint-title">{hint.title}</h2>
          {hint.hint?.trim() && <p className="hint-text">{hint.hint}</p>}
          {ids.includes(hint.id) ? (
            <button
              className="primary full-width"
              onClick={() => {
                const id = hint.id
                setHint(null)
                openWork(id, "collection")
              }}
            >
              <span>作品の詳細へ</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button className="primary full-width" onClick={collect}>
              <span>コレクションに入れる</span>
              <span aria-hidden="true">↓</span>
            </button>
          )}
        </Modal>
      )}
      {tagError && (
        <Modal close={() => setTagError("")} label="作品が見つかりません" showClose={false}>
          <h2>作品が見つかりません</h2>
          <p className="modal-description">
            タグの番号「{tagError}」に対応する作品がありません。もう一度かざしても表示されないときは、展示室のスタッフにお知らせください。
          </p>
          <button className="primary full-width" onClick={() => setTagError("")}>
            <span>コレクションへ</span>
            <span aria-hidden="true">→</span>
          </button>
        </Modal>
      )}
      {overlay === "end" && (
        <Modal close={() => setOverlay(null)} label="鑑賞を終えますか？" showClose={false}>
          <h2>鑑賞を終えますか？</h2>
          <p className="modal-description">
            {ids.length}点・お気に入り{favorites.length}点
          </p>
          {ids.length > 0 && (
            <button className="primary full-width" onClick={() => go("summary")}>
              <span>まとめを見る</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
          <button className="secondary full-width" onClick={() => setOverlay(null)}>
            <span>鑑賞をつづける</span>
          </button>
        </Modal>
      )}
      {overlay === "reset" && (
        <Modal close={() => setOverlay(null)} label="記録をリセット" showClose={false}>
          <h2>記録をリセットしますか？</h2>
          <p className="modal-description">集めた作品とお気に入りがすべて消えます。元に戻せません。</p>
          <button className="primary danger full-width" onClick={reset}>
            <span>リセットする</span>
          </button>
          <button className="secondary full-width" onClick={() => setOverlay(null)}>
            <span>キャンセル</span>
          </button>
        </Modal>
      )}
      {shareFallback && (
        <Modal close={() => setShareFallback("")} label="共有URL">
          <h2>共有URL</h2>
          <p className="modal-description">URLをコピーしてください。</p>
          <input
            className="share-input"
            aria-label="コレクションの共有URL"
            readOnly
            value={shareFallback}
            onFocus={(e) => e.target.select()}
          />
          <button className="primary full-width" onClick={() => setShareFallback("")}>
            <span>閉じる</span>
          </button>
        </Modal>
      )}
      {saveHelp && (
        <Modal close={() => setSaveHelp(false)} label="画像の保存" showClose={false}>
          <h2>画像を保存しました</h2>
          <p className="modal-description">
            パソコンでは「ダウンロード」フォルダに保存されます。スマートフォンで共有の画面が出ない場合は、上の画像を長押しして「写真に追加」（iPhone）または「画像をダウンロード」（Android）を選んでください。
          </p>
          <button className="primary full-width" onClick={() => setSaveHelp(false)}>
            <span>閉じる</span>
          </button>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  )
}

