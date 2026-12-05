# KYOW QUEST 公開手順（GitHub Pages・無料）

1. https://github.com でアカウントを作成してログイン。
2. 右上の「＋」→「New repository」。名前を `kyow-quest`、Public を選び「Create repository」。
3. 「uploading an existing file」をクリックし、このフォルダの中身（index.html / style.css / app.js / manifest.json / sw.js / icons フォルダ）をすべてドラッグ＆ドロップ。「Commit changes」を押す。
4. 「Settings」→「Pages」→ Branch を `main`、フォルダを `/ (root)` にして「Save」。
5. 1〜2分後、表示される `https://（ユーザー名）.github.io/kyow-quest/` が公開URLです。

## iPhoneのホーム画面に追加
SafariでそのURLを開き、共有ボタン →「ホーム画面に追加」。

## データについて
- 保存先は端末のブラウザ内（localStorage）です。**端末間同期は未実装**です。
- 「設定」からJSONでバックアップ・復元できます。スマホ⇄PCの移行にも使えます。
- Safariは長期間アクセスしないとデータを消すことがあるため、定期的にバックアップしてください。
- 更新時は、ファイルを上書きアップロードし、`sw.js` の `kq-v1` を `kq-v2` に変えると反映されます。
