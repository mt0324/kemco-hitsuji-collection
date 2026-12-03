#!/bin/sh
# 使い方: ./build.sh  → docs/ に公開用ファイルを出力（GitHub Pagesの公開フォルダ）（そのままWebサーバーに置ける）
set -e
cd "$(dirname "$0")"
ESBUILD=${ESBUILD:-esbuild}
rm -rf docs dist && mkdir -p docs/assets
cp index.html docs/ && touch docs/.nojekyll
[ -d public ] && cp -r public/. docs/
NODE_PATH=${NODE_PATH:-} $ESBUILD src/main.tsx --bundle --minify --format=esm --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' --outfile=docs/assets/main.js --target=es2020,safari15
echo "built docs/"
