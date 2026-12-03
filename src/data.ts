// ひつじ展 作品データ
// 出典：「ひつじリスト」2026-11-26版（作品名・作者・員数・材質技法・寸法・制作年・所管・Object Hub URL）
//       「ひつじ展 展示計画 V1」（onPlan：展示計画図に配置があるか）
// image / hint / description / keywords / related は未入力。学芸員資料・確認をもとに埋める。
// リストのメモ欄（内部メモ・AI生成の説明を含む）は取り込んでいない。

import { facetsOf } from "./facets"

export type SectionId = "east" | "story" | "animal" | "prayer" | "calendar" | "life"

// セクション色：作品を分類するための色（UIの操作色＝黒、お気に入り＝朱 とは役割を分ける）
// ink はその色の上に載せる文字色
export const sections: { id: SectionId; no: string; name: string; color: string; ink: string }[] = [
  { id: "east", no: "01", name: "東洋のひつじ", color: "#1F4FE0", ink: "#FFFFFF" },
  { id: "story", no: "02", name: "物語とひつじ", color: "#FFC21A", ink: "#111111" },
  { id: "animal", no: "03", name: "動物界のひつじ", color: "#00A862", ink: "#FFFFFF" },
  { id: "prayer", no: "04", name: "祈りとひつじ", color: "#7A3FE0", ink: "#FFFFFF" },
  { id: "calendar", no: "05", name: "暦とひつじ", color: "#22B8E6", ink: "#111111" },
  { id: "life", no: "06", name: "生活とひつじ", color: "#FF6FAE", ink: "#111111" },
]

export type CheckStatus = "未確認" | "確認中" | "掲載可" | "掲載不可"

export type Work = {
  id: string // 作品番号（H1など）。NFCのURL ?w=H1 と対応
  section: SectionId
  title: string
  titleEn?: string
  artist?: string
  date?: string
  material?: string
  quantity?: string // 員数
  size?: string // 寸法（cm）
  owner?: string // 所管
  hubUrl?: string // Keio Object Hubの作品ページ（ある場合のみ）
  image?: string // 未設定なら works/作品番号.webp / .png を探し、なければセクション色の札で代替表示
  imageCredit?: string // 写真の出典表記（Object Hub由来の写真で表示）
  imageLicense?: string // 画像のライセンス表記（例 "CC BY"）
  hint?: string // NFC読み取り直後の問い（学芸員確認済みのもののみ）
  description?: string // 解説キャプション
  keywords: string[]
  related: string[] // 関連作品ID
  onPlan: boolean // 展示計画V1の図面に配置があるか
  check: { image: CheckStatus; text: CheckStatus } // 画像・解説の掲載許諾/確認状況
}

export const works: Work[] = [
  { id: "H1", section: "east", title: "仏涅槃図", titleEn: "Death of the Historical Buddha", date: "16世紀 16th century", material: "絹本着色", quantity: "一幅", size: "総寸法199.3×86.3 本紙109.5×73.2", owner: "慶應義塾（センチュリー赤尾コレクション）", hubUrl: "https://objecthub.keio.ac.jp/object/1654", imageCredit: "慶應義塾（センチュリー赤尾コレクション）／Keio Object Hub", imageLicense: "CC BY", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H2", section: "east", title: "饕餮文鏡", titleEn: "Mirror with Taotie Monster Motif", date: "紀元前5世紀 5th century B.C.", material: "銅", quantity: "一点", size: "直径8.5 厚0.5", owner: "慶應義塾（センチュリー赤尾コレクション）", hubUrl: "https://objecthub.keio.ac.jp/object/2140", imageCredit: "慶應義塾（センチュリー赤尾コレクション）／Keio Object Hub", imageLicense: "CC BY", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H3", section: "east", title: "英語図解 11", titleEn: "English Illustrated, No11", artist: "歌川広重(三代)(筆) 福田熊次郎(版元)", date: "明治20年(1887)3月15日届", material: "竪大判錦絵", quantity: "2枚のうち1枚", size: "35.3×23.2", owner: "三田メディアセンター（慶應義塾図書館）ボン浮世絵コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/9965", imageCredit: "『英語図解 11』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H4", section: "east", title: "しんばんけだ物尽", artist: "歌川芳艶(筆)", date: "弘化4年(1845)〜嘉永5年(1852) 村田・米原", material: "竪大判錦絵", quantity: "1枚", size: "全体37.0×25.5 絵35.6×23.1", owner: "三田メディアセンター（慶應義塾図書館）ボン浮世絵コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/10009", imageCredit: "『しんばんけだ物尽』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H5", section: "east", title: "新板毛物づくし", titleEn: "Newly Published: Various Kinds of Animals", artist: "歌川芳盛(筆)文正堂(版元)", date: "安政6年(1859)8月改印", material: "竪大判錦絵", quantity: "1枚", size: "全体37.7×25.3 絵35.0×23.6", owner: "三田メディアセンター（慶應義塾図書館）ボン浮世絵コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/10018", imageCredit: "『新板毛物づくし』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H6", section: "east", title: "『華英通語』", size: "22.0×15.0", owner: "福澤研究センター", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H7", section: "east", title: "『日本書紀 巻第二十二（推古天皇条）』", artist: "舎人親王等・奉勅編", date: "〔寛永〕刊 覆慶長15年（1610）附訓本古活字版", material: "紙本", quantity: "1冊/15冊のうち", size: "27.8×18.6", owner: "斯道文庫", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H8", section: "east", title: "『頭書増補訓蒙圖彚 巻十二』", artist: "中村惕齋撰 額田正三郎編 下河邉拾水画", date: "寛政元年(1789)四月跋刊（京、九皐堂額田正三郎）", material: "紙本", quantity: "1冊/10冊のうち", size: "22.2×15.7", owner: "斯道文庫", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H9", section: "east", title: "『龍龕手鑑』8巻", artist: "遼釈行均 編", date: "髙徳山 歸真寺 朝鮮明嘉靖42年刊(1563)", size: "閉33.0×23.0 開33.0×43.7 箱寸37.2×27.0×18.0", owner: "三田メディアセンター（慶應義塾図書館）漢籍コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/12241", imageCredit: "『龍龕手鑑』8巻（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H10", section: "east", title: "『毛織物関税改正ニ関スル陳情理由書』", artist: "日本羅紗商協会 編", date: "大正14年", quantity: "一冊", size: "26.0×19.0", owner: "三田メディアセンター（慶應義塾図書館） 山中2号棟(T)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H11", section: "east", title: "『歴史冩眞帖. 大正乃巻』", date: "1916頃？", quantity: "一冊", size: "21.8×29.5", owner: "三田メディアセンター（慶應義塾図書館） 三田南館地下4階図書", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H12", section: "east", title: "ヒツジ中足骨", titleEn: "Left Metatarsus of a Sheep", date: "標茶町虹別シュワン熊送り場跡出土、近代 Excavated from the Nijibetsu Shuwan Kumaorkiba site, Shibechya town, Hokkaido, Modern Era", size: "2.3×10.0", owner: "文学部民族学考古学専攻", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H13", section: "story", title: "「教育十二支画報」(未) 本能寺に安田信長を襲ふほか", titleEn: "Educational Picture Album of the Twelve Zodiac Signs", artist: "安達吟光(筆)良故堂(奈良沢健次)(版元)", date: "明治39～41年(1906～1908)", material: "横大判錦絵 12", quantity: "画帖1冊（全12図）", size: "閉24.0×18.0 開24.0×35.5", owner: "三田メディアセンター（慶應義塾図書館）ボン浮世絵コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/10073", imageCredit: "「教育十二支画報」(未) 本能寺に安田信長を襲ふほか（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H14", section: "story", title: "『青い鳥』（羊）第5幕", titleEn: "Postcard of The Blue Bird (Sheep), Act 5", artist: "メーテルリンク(作)", date: "20世紀初頭 Early 20th century", material: "ポストカード", quantity: "一枚", size: "14.0×9.0", owner: "三田メディアセンター（慶應義塾図書館）小山内演劇絵葉書", hubUrl: "https://objecthub.keio.ac.jp/object/8854", imageCredit: "『青い鳥』（羊）第5幕（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H15", section: "story", title: "『青い鳥』アスラノフ（羊）", titleEn: "Postcard of The Blue Bird Aslanov (Sheep)", artist: "メーテルリンク(作)、アスラノフ(俳優)", date: "20世紀初頭 Early 20th century", material: "ポストカード", quantity: "一枚", size: "14.0×8.5", owner: "三田メディアセンター（慶應義塾図書館）小山内演劇絵葉書", hubUrl: "https://objecthub.keio.ac.jp/object/8834", imageCredit: "『青い鳥』アスラノフ（羊）（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H16", section: "story", title: "『イソップ物語』", titleEn: "Fables, of Æsop, and other eminent mythologists : with morals and reflections", artist: "ロジャー・レストレンジ", date: "1694年", quantity: "1冊", size: "32.5×20.5×4.0", owner: "三田メディアセンター（慶應義塾図書館） 三田地下4階特殊書庫(個人文庫)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H17", section: "story", title: "『伊曾保物語』 3巻", quantity: "3冊（上中下）", size: "27.0×19.5", owner: "三田メディアセンター（慶應義塾図書館） 三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H18", section: "story", title: "『おかあさんだいすき』", titleEn: "Ask Mr. Bear", artist: "マージョリー・フラック、岩波書店(訳)編、大澤昌助(絵)", date: "1954年", quantity: "1冊", size: "21.0×16.5", owner: "三田メディアセンター（慶應義塾図書館） 三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H19", section: "story", title: "『マザーグース』", titleEn: "Mother Goose", artist: "①アーサー・ラッカム挿絵 ②寺山修司訳、アーサー・ラッカム挿絵 ③谷川俊太郎訳、和田誠挿絵 ④Alice", date: "①1992 ②1984 ③1984-85 ④c1976 ⑤c1949", size: "①21.0×16.0 ②21.6×15.7 ③22.5×16.0 ⑤24.0×16.5", owner: "三田メディアセンター（慶應義塾図書館） ①三田研究室棟書庫個人文庫・和装本 ②日吉3階西閲覧室 ③日吉3階西閲覧室 ④三田旧館地下2階第3書庫 ⑤三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H20", section: "story", title: "『十二支鼠桃太郎(外題)』3巻", artist: "文溪堂鼎峨[米山鼎峨](作) 三二郎[北尾政美](画)", date: "安永9年(1780)", size: "17.3×12.4", owner: "三田メディアセンター（慶應義塾図書館） 三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H21", section: "story", title: "『有象列仙全伝巻 第四』", titleEn: "Youxiang liexian quanzhuan, vol. 4", artist: "明王世貞撰 汪雲鵬校", date: "〔江戸前期〕刊 [Early Edo period]", material: "紙本", quantity: "1冊/5冊中", size: "25.0×17.3", owner: "斯道文庫", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H22", section: "story", title: "黄初平叱石成羊", titleEn: "The Legend of Huang Chuping", artist: "北沢楽天", date: "1943（昭和18）年", size: "軸寸210.0×49.5 本紙117.8×31.7", owner: "福澤研究センター", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H23", section: "story", title: "童蒙教え草", size: "22.1×15.0", owner: "福澤研究センター", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H24", section: "story", title: "毛詩名物圖説 巻1（全9巻）", artist: "（輯） 〔清〕徐鼎", date: "文化5年（1808）", material: "紙本木版刷", size: "26.0×18.0", owner: "三田メディア", hubUrl: "https://objecthub.keio.ac.jp/ja/object/13442", imageCredit: "『毛詩名物圖説 巻1（全9巻）』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", imageLicense: "要確認", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H25", section: "story", title: "『中華手本唐人藏(外題)』", artist: "善交[森羅万象一世](作)、[北尾重政一世](画)", date: "寛政8序 1796", size: "17.2×12.5", owner: "三田メディアセンター（慶應義塾図書館） 三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H26", section: "story", title: "Paradisi in sole paradisus terrestris", artist: "John Parkinson", date: "1975 ファクシミリ版", size: "34.0×22.5×4.7", owner: "山中2号棟(T)", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H27", section: "story", title: "『子どものための絵本』", titleEn: "Bilderbuch für Kinder", artist: "F. J. ベルトゥーフ", date: "1982年", size: "閉21.0×24.0 開21.0×42.0", owner: "三田メディアセンター（慶應義塾図書館） メディア地下4階特殊書庫(別置資料)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H28", section: "animal", title: "『哺乳類の博物誌』", titleEn: "The Naturalist's library : ornithology", artist: "Sir William Jardine", date: "エディンバラほか 1845-1846", quantity: "1冊", size: "17.0×11.0", owner: "荒俣宏旧蔵 博物誌コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/13593", imageCredit: "『哺乳類の博物誌』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H29", section: "animal", title: "『英国の四足獣の博物誌』", titleEn: "The natural history of British quadrupeds : consisting of coloured figures, accompanied with scientific and general descriptions, of all the species that are known to inhabit the British Isles", artist: "Edward Donovan", date: "ロンドン 1820", quantity: "1冊", size: "24.0×15.5", owner: "荒俣宏旧蔵 博物誌コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/13560", imageCredit: "『英国の四足獣の博物誌』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H30", section: "animal", title: "Naturgeschichte der Säugethiere", artist: "Gotthilf Heinrich von Schubert", date: "1877", size: "31.5×22.5", owner: "メディア地下4階特殊書庫(準貴重書)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H31", section: "animal", title: "『哺乳類図譜』", titleEn: "Die Säugthiere in Abbildungen nach der Natur", artist: "Johann Christian Daniel Schreber, Georg August Goldfuss, Johann Andreas Wagner", date: "1774-1846", size: "28.5×22.5", owner: "メディア地下4階特殊書庫(準貴重書)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H32", section: "animal", title: "『閑暇のための動物奇態図譜』", titleEn: "Angenehmer und nützlicher Zeit-Vertreib mit Betrachtung curioser Vorstellungen allerhand kriechender, fliegender und schwimmender, auf dem Land und im Wasser sich befindender und nahrender Thiere, sowohl nach ihrer Gestalt und äusserlichen Beschaffenheit als auch nach der äccuratest davon verfertigten Structur ihrer Scelete oder Bein-Körper", artist: "Johann Daniel Meyer, George Leonhart Huth", date: "1748-1756", size: "42.5×30.0×5.0", owner: "メディア地下4階特殊書庫(準貴重書)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H33", section: "animal", title: "和漢三才圖會 105巻首1巻目1巻", artist: "寺島良安", date: "正徳5跋 1715", size: "26.0×18.1", owner: "三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H34", section: "animal", title: "『観相学』", artist: "デ・ラ・ポルタ", size: "33.0×23.5", owner: "井出先生", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H35", section: "animal", title: "ヒツジの頭", size: "横から見て：14.0×23.5 上から見て：12.0×22.0", owner: "民考", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H36", section: "animal", title: "ウラジロ", owner: "個人蔵", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H37", section: "animal", title: "アンモナイト", owner: "幼稚舎サイエンスミュージアム", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H38", section: "animal", title: "『園芸家の庭』", titleEn: "Le Jardin fleuriste : journal général des progrès et des intérêts horticoles et botaniques, contenant l'histoire, la description et la culture des plantes les plus rares et les plus méritantes nouvellement introduites en Europe", artist: "Ch. Lemaire", date: "1852", size: "24.7×17.5", owner: "メディア地下4階特殊書庫(準貴重書)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H39", section: "prayer", title: "Book of Hours in Latin and French (Use of Rome)", date: "フランス・ラングル 1480頃", material: "羊皮紙", size: "22.0×14.2", owner: "西洋中世写本コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/17403", imageCredit: "『Book of Hours in Latin and French (Use of Rome)』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H40", section: "prayer", title: "「ミサ典書」", titleEn: "Missal (the opening of the Easter Sequence)", date: "South‒West Germany, perhaps Upper Swabia 2nd half of the 15th c.", material: "羊皮紙", quantity: "断片", size: "作品19.2×14.0 マット34.5×28.2", owner: "西洋中世写本コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/17597", imageCredit: "「ミサ典書」（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H41", section: "prayer", title: "The Holy Bible : containing the Old Testament and the New", date: "1617", quantity: "一冊", size: "17.0×12.0", owner: "メディア5階貴重書室", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H42", section: "prayer", title: "Biblia Sacra iuxta vulgat[am] quam dicvnt editionem", artist: "Jean Benoit", date: "1552", size: "26.3×21.0×9.0 開26.3×44.0×12.0", owner: "メディア5階貴重書室", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H43", section: "prayer", title: "[漢語・ギリシャ語ノート]「羊飼い」", artist: "西脇順三郎", date: "post 1967", material: "インク、紙", quantity: "1", size: "開21.4×32.0 閉21.4×15.5", owner: "西脇順三郎コレクション", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H44", section: "prayer", title: "バイレロ", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H45", section: "prayer", title: "燔犠大踏鑑（三島の書）", size: "軸寸188.0×49.6 本紙117.6×31.8", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H46", section: "prayer", title: "ポスター「土方巽燔犠大踏鑑（付）コレクション展示即売」", titleEn: "Poster for \"Hijikata Tatsumi Hangi Daitohkan\", an auction at Seibu Department Store", artist: "横尾忠則", date: "1970年", size: "額寸113.8×83.6 本紙109.2×78.9", owner: "アート・センター（土方巽アーカイヴ）／NPO法人舞踏創造資源", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H48", section: "prayer", title: "Salome : a tragedy in one act", artist: "Oscar Wilde Aubrey Beardsley", date: "1894", size: "25.7×15.8", owner: "5階貴重書室", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H49", section: "prayer", title: "『主イエス・キリストの生涯』 エマオの晩餐 カナの婚礼", artist: "Hugo Janszoon van Woerden(印刷)", date: "Leiden 1500/02/12", quantity: "計21葉（断片）", size: "エマオ10.5×7.5 カナ10.5×7.5", owner: "西洋中世写本コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/6623", imageCredit: "『主イエス・キリストの生涯』 エマオの晩餐 カナの婚礼（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H50", section: "calendar", title: "Book of Hours in Latin (Calendar of March, in French)", date: "France late 15th c.", material: "羊皮紙", quantity: "断片", size: "作品16.3×11.7 マット31.5×25.2", owner: "西洋中世写本コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/17415", imageCredit: "『Book of Hours in Latin (Calendar of March, in French)』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H51", section: "calendar", title: "『羊飼いの暦』", titleEn: "Kalender of Shepardes", artist: "ウィリアム・パウエル", date: "1556年", quantity: "1冊", size: "25.0×18.5", owner: "三田メディアセンター（慶應義塾図書館） 三田メディアセンター（5階貴重書室）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H52", section: "calendar", title: "獣帯人間", titleEn: "llustration of a man's body and the parts that are governed by the zodiac.", date: "between 1501 and 1600", material: "羊皮紙", size: "30.5×21.0", owner: "三田メディアセンター（5階貴重書室）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H53", section: "calendar", title: "「3月の月暦図（白羊宮）」（時禱書写本零葉）", titleEn: "Calendar Page for March (Aries), Leaf from a Book of Hours", date: "北フランス c.1450", size: "20.2×14.6", owner: "個人蔵 （松田先生）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H54", section: "calendar", title: "アウロラ（連作「一日の四つの時」より）", titleEn: "Aurora, from The Four Times of Day", artist: "アドリアーン・コラールト（版画）、マルテン・デ・フォス（原画）", date: "1597年以前", size: "額寸40.5×46.4 本紙20.9×26.6", owner: "アート・センター", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H55", section: "calendar", title: "四神十二支文鏡", artist: "不明", date: "唐時代（7世紀）", material: "銅", quantity: "一面", size: "径24.1", owner: "（センチュリー赤尾コレクション）", hubUrl: "https://objecthub.keio.ac.jp/object/2235", imageCredit: "慶應義塾（センチュリー赤尾コレクション）／Keio Object Hub", imageLicense: "CC BY", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H56", section: "calendar", title: "見立十二時之内 寅浦里沢村田之助・巳弁天小僧尾上菊五郎・未あこや岩井半四郎", artist: "著者：豊原国周 出版者：政田屋平吉", date: "明治7カ年2月改印 1874", material: "大判錦絵三枚続", quantity: "三枚続のうち一図", size: "全体36.3×71.5 絵35.4×71.5", owner: "ボン浮世絵コレクション", hubUrl: "https://objecthub.keio.ac.jp/object/9786", imageCredit: "『見立十二時之内 寅浦里沢村田之助・巳弁天小僧尾上菊五郎・未あこや岩井半四郎』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H57", section: "life", title: "羊の毛の筆", size: "約30.0×約1.0", owner: "個人蔵", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H58", section: "life", title: "羊言印譜+印鑑", artist: "松浦羊言", date: "1934", size: "印譜：19.0×13.0 印鑑：直径2.5 高4.8", owner: "メディア地下2階図書", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H59", section: "life", title: "呉氏重訂 本草綱目 巻序･図巻上", date: "順治12(1655)刊", owner: "富士川文庫（古医書コレクション） 信濃町メディア地下閉架書庫", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H60", section: "life", title: "呉氏重訂 本草綱目 四十九巻-五十巻上", date: "順治12(1655)刊", size: "27cm", owner: "富士川文庫（古医書コレクション）", hubUrl: "https://objecthub.keio.ac.jp/object/11321", imageCredit: "『呉氏重訂 本草綱目 四十九巻-五十巻上』（慶應義塾大学メディアセンターデジタルコレクション画像を改変）", keywords: [], related: [], onPlan: false, check: { image: "未確認", text: "未確認" } },
  { id: "H61", section: "life", title: "重修政和經史證類備用本草", artist: "(宋)唐慎微撰 ; (宋)曹考忠校", date: "萬曆9 1581 刊", size: "26.5×16.5", owner: "富士川文庫（古医書コレクション） 信濃町メディア地下閉架書庫", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H62", section: "life", title: "信使着広間発御饗応菓子三ケ日仕分書 文化八辛未年（外題）", artist: "写 半（石井治兵衛控）", quantity: "一冊", size: "23.1×26.5", owner: "魚菜文庫", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H63", section: "life", title: "西洋料理通 2巻", artist: "英人撰述 ; 魯文編 ; 暁齋画", date: "明治5 1872 刊", size: "18.1×12.5", owner: "三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H64", section: "life", title: "飲膳正要(序) 3巻", date: "寛政1 1789", size: "27.1×19.2", owner: "三田研究室棟書庫個人文庫・和装本", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H65", section: "life", title: "The forme of cury", artist: "Pegge, Samuel", date: "1780", size: "21.6×13.5", owner: "メディア地下4階特殊書庫(準貴重書)", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
  { id: "H68", section: "life", title: "Africæ : Accurate tabuia ex officina Nic. Visscher.", artist: "Nicolaes Visscher", date: "アムステルダム 1690", size: "全体46.4×56.0 絵43.0×54.0", owner: "三田5階貴重書室", keywords: [], related: [], onPlan: true, check: { image: "未確認", text: "未確認" } },
]

// 画像の候補：data の image → works/作品番号.webp（切り抜き済み・透過）→ works/作品番号.png
export const imageCandidates = (w: Work) =>
  [w.image, `works/${w.id}.webp`, `works/${w.id}.png`].filter((v): v is string => !!v)

export const workById = (id: string) => works.find((w) => w.id === id.toUpperCase())
export const sectionOf = (w: Work) => sections.find((s) => s.id === w.section)!

// 関連作品：作品の本質的な共通点（作者・主題・技法・コレクション）で選ぶ。
// 学芸員が related に入れた作品を最優先し、共通点の強い順に最大3点。セクションをまたぐつながりを少し優先する。
// 共通点が足りないときは、同じセクションで番号の近い作品で補う。
const WEIGHT: Record<string, number> = { a: 3, s: 2, f: 1.5, c: 1 }
export function relatedWorks(work: Work, limit = 3) {
  const mine = facetsOf(work)
  const picked: { work: Work; reason: string | null }[] = []
  const has = (w: Work) => w.id === work.id || picked.some((p) => p.work.id === w.id)
  work.related.forEach((id) => {
    const w = workById(id)
    if (w && !has(w)) picked.push({ work: w, reason: null })
  })
  const scored = works
    .filter((w) => !has(w) && w.onPlan)
    .map((w) => {
      const shared = facetsOf(w).filter((f) => mine.some((m) => m.key === f.key))
      shared.sort((x, y) => WEIGHT[y.key[0]] - WEIGHT[x.key[0]])
      const score = shared.reduce((n, f) => n + WEIGHT[f.key[0]], 0) + (shared.length && w.section !== work.section ? 0.5 : 0)
      return { w, score, reason: shared[0]?.label ?? null }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || num(a.w) - num(b.w))
  scored.forEach((r) => picked.length < limit && picked.push({ work: r.w, reason: r.reason }))
  if (picked.length < limit) {
    works
      .filter((w) => w.section === work.section && w.onPlan && !has(w))
      .sort((a, b) => Math.abs(num(a) - num(work)) - Math.abs(num(b) - num(work)))
      .forEach((w) => picked.length < limit && picked.push({ work: w, reason: null }))
  }
  return picked.slice(0, limit)
}
const num = (w: Work) => parseInt(w.id.slice(1), 10)

// 画像がない作品の代替アイコン用の短い文字
export function shortLabel(w: Work) {
  const t = w.title.replace(/[『』「」【】〔〕\[\]()（）\s]/g, "")
  if (/^[A-Za-z]/.test(t)) {
    const words = w.title.replace(/[^A-Za-z\s]/g, " ").split(/\s+/).filter((s) => s.length > 2)
    return words.slice(0, 2).map((s) => s[0].toUpperCase()).join("")
  }
  return t.slice(0, 2)
}
