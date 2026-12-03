#!/bin/sh
# 使い方: npm run build  → assets/main.js と assets/main.css を作り直す
# GitHub Pages はリポジトリの一番上（/ (root)）をそのまま公開する設定
set -e
cd "$(dirname "$0")"
ESBUILD=${ESBUILD:-./node_modules/.bin/esbuild}
mkdir -p assets
$ESBUILD src/main.tsx --bundle --minify --format=esm --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' --outfile=assets/main.js --target=es2020,safari15
echo "built assets/"
