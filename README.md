# KeMCo ひつじ展 コレクション

KeMCo新春展「ひつじ展」で、NFCタグから作品を集めて持ち帰るWebアプリ。
公開URL：https://mt0324.github.io/kemco-hitsuji-collection/ （GitHub Pages：main ブランチの / (root)）

## NFCタグに書き込むURL
`https://mt0324.github.io/kemco-hitsuji-collection/?w=H12` のように作品番号を付ける。
検証用：末尾に `?dev=1` を付けると「作品を読み込む」ボタンでNFCをシミュレーションできる。

## 構成
- `index.html` 公開ページ（`assets/` のビルド結果を読み込む）
- `src/data.ts` 作品データ（ひつじリスト 2026-11-26版から作成）。image / hint / description / keywords / related は未入力
- `src/App.tsx` 画面と状態管理 / `src/components.tsx` 落下演出ほか / `src/card.ts` 保存用PNG / `src/storage.ts` 端末への保存
- `works/` 作品画像。`works/H12.png` のように作品番号のファイル名で置くだけで表示される（data.ts の変更は不要。背景透過PNG・正方形・500px程度・200KB以下推奨）。画像がない作品はセクション色の円で表示
- `assets/` ビルド結果（自動生成。直接編集しない）

## 開発
`npm install` → `npm run dev`（http://localhost:5173）→ 変更後に `npm run build` して commit

## 保存
localStorage（キー `kemco-hitsuji-v1`）。共有URL（?collection=...）を開いても自分の記録は上書きされない。
