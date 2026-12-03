#!/bin/sh
# 使い方: npm run build  → assets/main.js と assets/main.css を作り直す
# GitHub Pages はリポジトリの一番上（/ (root)）をそのまま公開する設定
set -e
cd "$(dirname "$0")"
ESBUILD=${ESBUILD:-./node_modules/.bin/esbuild}
mkdir -p assets
$ESBUILD src/main.tsx --bundle --minify --format=esm --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' --outfile=assets/main.js --target=es2020,safari15
# キャッシュ対策：ファイルの中身が変わるたびに index.html の読み込み先に ?v=（中身のハッシュ）を付け替える
V=$(cat assets/main.js assets/main.css | (sha1sum 2>/dev/null || shasum) | cut -c1-10)
sed -i.bak -E "s#assets/main\.(js|css)(\?v=[0-9a-f]*)?\"#assets/main.\1?v=$V\"#g" index.html && rm -f index.html.bak
echo "built assets/ (v=$V)"
