# 旅のしおり

中身は合言葉で暗号化しています（PBKDF2-SHA256 60万回 → AES-256-GCM、先頭12バイトがIV、ソルトは `lock.js`）。

- `app.enc` 画面、`data.enc` データ、`src.enc` 元データ一式（tar.gz）
- 更新のしかた：合言葉で `src.enc` を開き、`work/build_data.py` を直して `work/build.py` を実行する
