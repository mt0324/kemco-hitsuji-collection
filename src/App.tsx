import { useEffect, useMemo, useState } from "react"
import {
  Artwork,
  Brand,
  CollectionField,
  EmptyCollection,
  Icon,
  Modal,
  SectionChip,
  WorkDescription,
} from "./components"
import { relatedWorks, sections, workById, works, type Work } from "./data"
import { STORAGE_KEY, clear, load, parseSaved, save, today } from "./storage"
import { renderCard } from "./card"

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
  history.replaceState(null, "", url.href)
}

// Object Hub由来の写真（works/H*.jpg）が表示されているときだけ出典を出す（CC BYの表示義務）
function ImageCredit({ work }: { work: Work }) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setShown(true)
    img.src = `works/${work.id}.jpg`
  }, [work.id])
  if (!shown) return null
  return (
    <p className="image-credit">
      画像：{work.imageCredit || work.owner}
      {work.imageLicense && work.imageLicense !== "要確認" ? `（${work.imageLicense}）` : ""}{" "}
      <a href={work.hubUrl} target="_blank" rel="noreferrer">
        出典
      </a>
    </p>
  )
}

export default function App() {
  const shared = useMemo(sharedCollection, [])
  const sharedView = shared.ids.length > 0
  const saved = useMemo(() => (sharedView ? null : load()), [sharedView])
  const nfcParam = useMemo(() => params.get("w"), [])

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
      setToast("この作品は見つかりませんでした")
      return
    }
    if ((saved?.ids || []).includes(work.id)) openWork(work.id, "collection")
    else setHint(work)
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

  const go = (next: Page) => {
    setPage(next)
    setOverlay(null)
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
    setReturnTo(from || (page === "detail" ? returnTo : page))
    setSelected(id)
    go("detail")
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
  const saveImage = async () => {
    setSaving(true)
    try {
      const url = await renderCard(ids, favorites, visitDate)
      const link = document.createElement("a")
      link.href = url
      link.download = "KeMCo-hitsuji-collection.png"
      link.click()
      setToast("画像を保存しました")
    } catch {
      setToast("画像の作成に失敗しました。もう一度お試しください。")
    } finally {
      setSaving(false)
    }
  }

  const current = workById(selected) || works[0]
  const collected = ids.map((id) => workById(id)!).filter(Boolean)
  const collectionCount = `${ids.length}点・お気に入り${favorites.length}点`
  const related = relatedWorks(current)
  const metadata = (
    [
      ["作者", current.artist],
      ["年代", current.date],
      ["素材", current.material],
      ["員数", current.quantity],
    ] as const
  ).filter(([, v]) => v?.trim())
  const heroWorks = ["H2", "H14", "H29", "H55"].map((id) => workById(id)!)
  const sectionCounts = sections
    .map((s) => ({ ...s, count: collected.filter((w) => w.section === s.id).length }))
    .filter((s) => s.count > 0)

  return (
    <div className={`app page-${page}`}>
      <header className="site-header">
        <Brand onClick={() => go("landing")} />
        <button
          className="icon-button about-link"
          aria-label="この体験について"
          onClick={() => setOverlay("about")}
        >
          <Icon name="help" size={23} />
        </button>
      </header>

      {page === "landing" && (
        <main className="landing">
          <section className="hero">
            <div className="hero-copy">
              <p className="hero-exhibition">KeMCo 新春展 ひつじ展</p>
              <h1>
                <span>出会った作品を、</span>
                <span className="title-underline">わたしのコレクションに。</span>
              </h1>
              <p className="hero-description">
                展示で出会った作品を、自分だけのコレクションにできます。
              </p>
              <button className="primary hero-cta" onClick={begin}>
                {started ? "コレクションにもどる" : "コレクションをはじめる"}
                <Icon name="arrow" size={21} />
              </button>
            </div>
            <div className="hero-visual" aria-hidden="true">
              {heroWorks.map((w, i) => (
                <div key={w.id} className={`hero-object hero-object-${i + 1}`}>
                  <Artwork work={w} />
                </div>
              ))}
            </div>
          </section>
          <ol className="how-section" aria-label="体験の流れ">
            <li className="step">
              <strong>かざす</strong>
              <span>作品のタグにスマートフォンをかざす。</span>
            </li>
            <li className="step">
              <strong>あつめる</strong>
              <span>ヒントを見て、作品をコレクションに入れる。</span>
            </li>
            <li className="step">
              <strong>持ち帰る</strong>
              <span>コレクションを画像やURLで残す。</span>
            </li>
          </ol>
          {DEV && (
            <div className="prototype-strip">
              <p>検証用：「作品を読み込む」でNFC体験を試せます。</p>
            </div>
          )}
        </main>
      )}

      {started && !sharedView && (
        <main
          className={`collection-page content-page ${page !== "collection" ? "page-hidden" : ""}`}
          aria-hidden={page !== "collection"}
        >
          <div className="page-heading">
            <h1>
              わたしのコレクション
              <span className="count-label">{ids.length}点</span>
            </h1>
            <div className="view-toggle" aria-label="表示方法">
              <button
                className={view === "pile" ? "active" : ""}
                aria-label="積み重ね表示"
                aria-pressed={view === "pile"}
                onClick={() => setView("pile")}
              >
                <Icon name="pile" />
              </button>
              <button
                className={view === "grid" ? "active" : ""}
                aria-label="一覧表示"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                <Icon name="grid" />
              </button>
            </div>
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
                    <div
                      key={w.id}
                      className={`organized-work ${favorites.includes(w.id) ? "favorite-card" : ""}`}
                    >
                      <button onClick={() => openWork(w.id)}>
                        <Artwork work={w} />
                        <span>{w.title}</span>
                      </button>
                      <button
                        className="mini-star"
                        aria-label={`${w.title}のお気に入りを切り替え`}
                        aria-pressed={favorites.includes(w.id)}
                        onClick={() => favorite(w.id)}
                      >
                        <Icon name="star" size={17} />
                      </button>
                    </div>
                  ))
                ) : (
                  <EmptyCollection />
                )}
              </div>
            )}
            {ids.length > 0 && ids.length < 3 && (
              <p className="canvas-instructions">タップで詳細／長押しでお気に入り</p>
            )}
          </div>
          <div className="scan-action">
            {DEV ? (
              <>
                <button className="primary" onClick={() => setOverlay("scan")}>
                  <Icon name="scan" size={20} />
                  作品を読み込む
                  <Icon name="arrow" size={18} />
                </button>
                <span>検証用：NFCタグの読み取りをシミュレーション</span>
              </>
            ) : (
              ids.length > 0 && <span>作品のタグにかざすと、コレクションに加わります</span>
            )}
          </div>
        </main>
      )}

      {page === "favorites" && (
        <main className="content-page favorites-page">
          <button className="back-link" onClick={() => go("collection")}>
            <Icon name="back" size={17} />
            コレクションにもどる
          </button>
          <div className="page-heading">
            <h1>
              お気に入り
              <span className="count-label">{favorites.length}点</span>
            </h1>
          </div>
          {favorites.length ? (
            <div className="favorite-grid">
              {favorites.map((id) => {
                const w = workById(id)!
                return (
                  <article className="work-card" key={id}>
                    <button className="work-card-main" onClick={() => openWork(id)}>
                      <div className="work-card-image">
                        <Artwork work={w} />
                      </div>
                      <h2>{w.title}</h2>
                      <SectionChip work={w} />
                    </button>
                    <button
                      className="favorite-remove"
                      onClick={() => favorite(id)}
                      aria-label={`${w.title}のお気に入りを解除`}
                    >
                      <Icon name="star" size={18} />
                      お気に入りを解除
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <p className="empty-state">作品を長押しするとお気に入りに追加できます</p>
          )}
        </main>
      )}

      {page === "detail" && (
        <main className="detail-page content-page">
          <button className="back-link" onClick={() => go(returnTo)}>
            <Icon name="back" size={17} />
            {returnTo === "favorites" ? "お気に入り" : returnTo === "summary" ? "まとめ" : "コレクション"}
            にもどる
          </button>
          <div className="detail-layout">
            <div className="detail-art-panel">
              <Artwork work={current} />
            </div>
            <div className="detail-info">
              <SectionChip work={current} />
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
                  <Icon name="star" />
                  {favorites.includes(current.id) ? "お気に入りを解除" : "お気に入りに追加"}
                </button>
              )}
              <WorkDescription key={current.id} text={current.description} />
              {current.hubUrl && <ImageCredit work={current} />}
              {current.hubUrl && (
                <a className="hub-link" href={current.hubUrl} target="_blank" rel="noreferrer">
                  Keio Object Hubで見る <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
          {related.length > 0 && (
            <section className="related-section">
              <h2>関連する作品</h2>
              <div className="related-grid">
                {related.map(({ work, common }) => (
                  <button className="related-card" key={work.id} onClick={() => openWork(work.id)}>
                    <div className="related-image">
                      <Artwork work={work} />
                    </div>
                    {common[0] ? (
                      <span className="relation-tag">
                        <Icon name="link" size={13} />「{common[0]}」でつながる
                      </span>
                    ) : (
                      <SectionChip work={work} />
                    )}
                    <h3>{work.title}</h3>
                  </button>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {page === "summary" && (
        <main className="summary-page content-page">
          <button className="back-link" onClick={begin}>
            <Icon name="back" size={17} />
            {sharedView ? "自分のコレクションへ" : "鑑賞をつづける"}
          </button>
          <div className="summary-heading">
            <h1>今日のコレクション</h1>
            <p>{collectionCount}</p>
          </div>
          <section className="souvenir-card">
            <div className="souvenir-meta">
              <span>KeMCo 新春展 ひつじ展</span>
              <time dateTime={visitDate.replace(/\./g, "-")}>{visitDate}</time>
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
                      {s.name} {s.count}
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
                  <Artwork work={w} />
                  <span>{w.title}</span>
                </button>
              ))}
            </div>
          </section>
          <div className="summary-actions">
            <button className="primary" onClick={saveImage} disabled={saving || !ids.length}>
              <Icon name="download" size={18} />
              {saving ? "画像を作成中…" : "カードを画像で保存"}
            </button>
            <button className="secondary" onClick={share} disabled={!ids.length}>
              <Icon name="share" size={18} />
              コレクションを共有
            </button>
          </div>
          <a
            className="explore-link"
            href="https://objecthub.keio.ac.jp/ja"
            target="_blank"
            rel="noreferrer"
          >
            Keio Object Hubでほかの資料を探す <span aria-hidden="true">↗</span>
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
            <Icon name="grid" size={19} />
            <span>コレクション</span>
          </button>
          <button className={page === "favorites" ? "active" : ""} onClick={() => go("favorites")}>
            <Icon name="star" size={19} />
            <span>
              お気に入り
              {favorites.length > 0 && <small>{favorites.length}</small>}
            </span>
          </button>
          <span className="nav-divider" />
          <button onClick={() => setOverlay("end")}>
            <Icon name="end" size={19} />
            <span>鑑賞を終了する</span>
          </button>
        </nav>
      )}
      {(page === "landing" || page === "summary") && (
        <footer className="site-footer">慶應義塾ミュージアム・コモンズ</footer>
      )}

      {overlay === "about" && (
        <Modal close={() => setOverlay(null)} label="この体験について">
          <h2>この体験について</h2>
          <div className="about-instructions">
            <h3>NFCタグの読み取り方</h3>
            <p>
              スマートフォンの画面をオンにして、端末の上部か背面を作品のタグに近づけます。表示された通知をタップしてください。
            </p>
            <p>記録はこの端末のブラウザーに保存されます。</p>
          </div>
          {DEV && (
            <div className="prototype-notice">
              <p>検証モード：「作品を読み込む」でNFC読み取りをシミュレーションできます。</p>
            </div>
          )}
          <button className="primary full-width" onClick={() => setOverlay(null)}>
            体験にもどる
            <Icon name="arrow" size={18} />
          </button>
        </Modal>
      )}
      {overlay === "scan" && DEV && (
        <Modal close={() => setOverlay(null)} label="作品を読み込む" className="scan-modal">
          <h2>読み込む作品を選ぶ</h2>
          {sections.map((s) => (
            <section key={s.id} className="scan-section">
              <h3 style={{ ["--sec" as string]: s.color }}>{s.name}</h3>
              <div className="scan-grid">
                {works
                  .filter((w) => w.section === s.id)
                  .map((w) => (
                    <button
                      key={w.id}
                      onClick={() => {
                        setOverlay(null)
                        if (ids.includes(w.id)) openWork(w.id)
                        else setHint(w)
                      }}
                      className={ids.includes(w.id) ? "already-collected" : ""}
                    >
                      <div>
                        <Artwork work={w} />
                        {ids.includes(w.id) && (
                          <span className="collected-check">
                            <Icon name="check" size={13} />
                            収集済み
                          </span>
                        )}
                      </div>
                      <span>
                        {w.id} {w.title}
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          ))}
        </Modal>
      )}
      {hint && (
        <Modal close={collect} label="作品を楽しむヒント" className="hint-modal">
          <div className="hint-work">
            <Artwork work={hint} />
            <div>
              <SectionChip work={hint} />
              <h2>{hint.title}</h2>
            </div>
          </div>
          {hint.hint?.trim() && <p className="hint-text">{hint.hint}</p>}
          <button className="primary full-width" onClick={collect}>
            コレクションに入れる
            <Icon name="down" size={18} />
          </button>
        </Modal>
      )}
      {overlay === "end" && (
        <Modal close={() => setOverlay(null)} label="鑑賞を終了しますか？" showClose={false}>
          <h2>鑑賞を終了しますか？</h2>
          <p className="modal-description">{collectionCount}</p>
          {ids.length > 0 && (
            <button className="primary full-width" onClick={() => go("summary")}>
              まとめを見る
              <Icon name="arrow" size={18} />
            </button>
          )}
          <button className="end-cancel" onClick={() => setOverlay(null)}>
            鑑賞をつづける
          </button>
        </Modal>
      )}
      {overlay === "reset" && (
        <Modal close={() => setOverlay(null)} label="記録をリセット" showClose={false}>
          <h2>記録をリセットしますか？</h2>
          <p className="modal-description">
            集めた作品とお気に入りがすべて消えます。元に戻すことはできません。
          </p>
          <button className="primary full-width" onClick={reset}>
            リセットする
          </button>
          <button className="end-cancel" onClick={() => setOverlay(null)}>
            キャンセル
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
            閉じる
          </button>
        </Modal>
      )}
      {toast && (
        <div role="status" className="toast">
          <Icon name="check" size={17} />
          {toast}
        </div>
      )}
    </div>
  )
}

