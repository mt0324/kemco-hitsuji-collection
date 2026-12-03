#!/bin/bash
# Keio Object Hub から作品画像を取得して works/作品番号.jpg に保存する（GitHub Actions で実行）
# 対象：src/data.ts で hubUrl がある作品。結果（ライセンス・提供元）は tools/objecthub/report.tsv に記録
set -u
mkdir -p tools/objecthub/originals
report=tools/objecthub/report.tsv
printf "id\tobject\timage\tbytes\tlicense\tsource\n" > "$report"
grep -o 'id: "H[0-9]*"[^}]*hubUrl: "https://objecthub.keio.ac.jp/[a-z/]*object/[0-9]*"' src/data.ts |
  sed -E 's/id: "(H[0-9]+)".*object\/([0-9]+)"/\1 \2/' |
  while read -r id obj; do
    page=$(mktemp)
    curl -sfL --max-time 60 "https://objecthub.keio.ac.jp/ja/object/$obj" -o "$page" || echo "page failed: $id"
    lic=$(grep -o 'CC[ -][A-Z0-9 .-]*\|パブリックドメイン\|Public Domain\|PDM\|CC0' "$page" 2>/dev/null | sort -u | tr '\n' ' ')
    # 画像の提供元（IIIFマニフェストのドメインで判定）
    src="other"
    grep -q 'dcollections.lib.keio.ac.jp' "$page" && src="library"
    grep -q 'api-iiif.db.kemco.keio.ac.jp' "$page" && src="kemco"
    # 作品ページに載っている代表画像（og:image）
    img=$(grep -o 'https://file.objecthub.keio.ac.jp/image/[^"'"'"' ]*\.jpg' "$page" | head -1)
    tmp=$(mktemp)
    status="none"; bytes=0
    if [ -n "$img" ] && curl -sfL --max-time 120 "$img" -o "$tmp" &&
       file --mime-type -b "$tmp" | grep -q '^image/'; then
      convert "$tmp" -auto-orient -resize '900x900>' -strip -quality 82 "tools/objecthub/originals/$id.jpg" && status="ok"
      bytes=$(stat -c %s "tools/objecthub/originals/$id.jpg" 2>/dev/null || echo 0)
    fi
    rm -f "$tmp" "$page"
    printf "%s\t%s\t%s\t%s\t%s\t%s\n" "$id" "$obj" "$status" "$bytes" "$lic" "$src" >> "$report"
    sleep 1
  done
cat "$report"
