# 瀬戸内ドライブ旅のしおり

HTML・CSS・JavaScriptだけで動くスマホ用のしおりです。

| ファイル | 役割 |
|---|---|
| data.js | 日程・施設・宿・チェック項目。**直すのはここ** |
| app.js | 動き |
| style.css | 見た目 |
| index.html / manifest.json / sw.js / icon-*.png | 画面の枠、ホーム画面追加、圏外対応 |

## 公開（GitHub Pages）
1. 職員旅行とは**別の新しいリポジトリ**を作る
2. このフォルダの9ファイルをアップロード
3. Settings → Pages → Branch を main / (root) にして Save

## 直したとき
data.js を直し、sw.js の CACHE_NAME の数字を1つ上げて、2つとも上書きアップロードします。

予約番号や氏名は書かないでください。公開したファイルは誰でも読めます。
