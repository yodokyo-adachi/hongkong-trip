# 旅のしおり

中身は合言葉で暗号化しています（PBKDF2-SHA256 60万回 → AES-256-GCM、先頭12バイトがIV、ソルトは `lock.js`）。

- `app.enc` 画面、`data.enc` データ、`src.enc` 元データ一式（tar.gz）
- 更新のしかた：`src.enc` を開いて新しいフォルダに広げ、`RULES.md` を読む。`data/` を直し、`build.py`、`check.js` の順に実行する
- 開き方（合言葉は環境変数 `TABI_PASS`）：

```python
import os, re, sys, io, tarfile, hashlib, unicodedata
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
repo, out = sys.argv[1:]
salt = re.search(r"SALT = '(\w+)'", open(f'{repo}/lock.js').read())[1]
pw = re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKC', os.environ['TABI_PASS']).lower())
key = hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(salt), 600000)
b = open(f'{repo}/src.enc', 'rb').read()
tarfile.open(fileobj=io.BytesIO(AESGCM(key).decrypt(b[:12], b[12:], None))).extractall(out)
```
