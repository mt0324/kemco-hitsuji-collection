# KeMCo ひつじ展 コレクション

Figma Makeのプロトタイプ（2026-12-03時点）を引き継いだWebアプリ。

## 使い方
- `npm install` → `npm run dev`（http://localhost:5173 で確認）→ `npm run build`（`docs/` が公開用ファイル。GitHub Pagesは main ブランチの /docs を公開する設定）
- 検証モード：URLに `?dev=1` を付けると「作品を読み込む」でNFC読み取りをシミュレーションできる

## NFCタグに書き込むURL
`https://（公開先）/?w=H12` のように作品番号を付ける。大文字小文字は問わない。

## ファイル
- `src/data.ts` 作品データ（ひつじリスト 2026-11-26版から作成）。image / hint / description / keywords / related は未入力
- `src/App.tsx` 画面と状態管理、`src/components.tsx` 落下演出など、`src/card.ts` 保存用PNG、`src/storage.ts` 端末への保存
- 画像は `public/works/` に置き、data.ts の image に `works/H12.png`（先頭に / を付けない） のように書く（背景透過PNG推奨）

## 保存
localStorage（キー `kemco-hitsuji-v1`）に保存。共有URL（?collection=...）を開いても自分の記録は上書きされない。
