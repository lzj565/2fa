# 2FA Local

基于 [Authenticator.sh 的 Chrome 扩展](https://github.com/authenticator-sh/2fa) 1.16.8 的独立 MIT 分支。验证码在本机生成，添加和批量导入没有套餐数量限制。仍需遵守浏览器存储容量、文件格式及重复账号校验。

保留 TOTP、Steam Guard、二维码扫描、分组、密码保护、Passkey、钓鱼网站提醒、快捷填充、本地快照及文件备份。已移除上游计费、试用、云备份、营销和遥测。

## 安装与迁移

1. 使用 Node.js 和 npm，在项目目录运行下方构建命令。已有构建产物时可直接使用 `dist/`。
2. 打开 `chrome://extensions`，开启开发者模式，点击“加载已解压的扩展程序”，选择 `dist/`。若使用 ZIP，先解压并选择含 `manifest.json` 的目录。
3. 确认扩展名为 **2FA Local**，ID 为 `bgiechefipooipihlkomlanniokogkph`。该 ID 由清单公钥固定，移动构建目录不会改变 ID。以后更新请在原目录重新构建并点击重新加载。
4. 从旧版迁移时先在原版导出密码保护的备份，妥善保存导出密码。在新版设置的备份页导入，核对账号数量和验证码，重新配置密码保护及 Passkey。确认可用前请保留原版和备份。旧版的 Chrome 同步数据、云备份、订阅和本地设置不会随新 ID 自动迁移。

## 隐私与联网

- 账号和设置默认保存在本机，自动快照存放于 IndexedDB。默认不做网络校时，也不向上游注册、上报或请求策略。没有安装和卸载回访页面。
- Chrome 同步默认关闭。主动开启后，Chrome 通过 Google 账号同步账号数据和保险库元数据。未开启密码保护时，扩展会把未加密的账号记录交给 Chrome。同步有容量上限，建议另外保留加密文件备份。
- 设置中的“立即检测”会主动请求 Akamai、Time.now 和 Cloudflare 校时。校正最多有效五分钟，不自动续期。请保持设备时钟准确。
- 帮助和支持按钮会打开上游网站。分享链接在本地生成，打开时会加载上游分享页。链接片段包含限时验证码数据，页面脚本可读取该片段。只向可信的人分享。
- 本地站点匹配、填充历史以及安全提醒用于扩展功能。没有向服务器发送操作事件的队列。

## 构建与验证

```sh
npm ci
npm run build
npm run check:bundle
npm run typecheck
npm test
npx playwright install chromium --no-shell
npm run test:e2e
```

`npm run verify` 还会通过 `check:deps` 主动访问三个校时服务。仅运行离线测试时使用上面的类型检查和单元测试命令。

`public/manifest.json` 仅包含公钥。生成本地身份时使用的 `2fa-local.pem` 为私钥，请单独安全保存，禁止提交或打包。加载解压扩展和重新构建只需要公钥。分发时保留 [MIT 许可证](LICENSE) 和原作者版权声明。

## Permissions

The extension requests the **minimum permissions** required for its functionality:

| Permission   | Reason                                                                          |
|--------------|---------------------------------------------------------------------------------|
| `storage`    | Store accounts and settings in `chrome.storage` (local, session and optional sync) |
| `activeTab`  | Read the current tab's hostname to highlight the matching account, capture the tab for QR scanning, and — only when you pick the right-click item — insert a code into that tab |
| `contextMenus` | Add "Insert 2FA code" to the right-click menu on text fields, and "Copy 2FA code for this site" everywhere else on a page |
| `scripting`  | Run the insert routine in the tab, for that one invocation, under the `activeTab` grant the click provides |
| `sidePanel`  | Open the app in Chrome's side panel, when you pick that in Settings → Open as. It grants the extension nothing about the browser or its tabs: it is what lets an extension page be docked beside them |

Camera scanning needs no manifest permission: it uses the browser's standard
camera prompt on an extension page, granted per extension origin and revocable
in site settings. It is never requested until the scanner is opened.

The extension does **not** request:
- `host_permissions` of any kind
- Content scripts — nothing of this extension is declared to run on any page,
  and nothing of it is running on a page you have not invoked it from
- `tabs`, `cookies`, `webRequest`, or any other broad permissions

This means the extension **cannot read or modify any page on its own**. Two
things happen on your instruction and nowhere else: under `activeTab` it reads
the active tab's hostname while the popup is open, to highlight the account
matching that site — switchable off in Settings, which also erases the history
it collected — and it inserts a code into a page when you pick it out of the
right-click menu.

### Inserting a code into a page

Right-clicking a text field offers one item, "Insert 2FA code"; right-clicking
anywhere else on a page offers "Copy 2FA code for this site", which puts the
same code on the clipboard and never types it into a field. Both are removable
in Settings. The same action has a keyboard shortcut, `Ctrl+Shift+Y`
(`⌘⇧Y` on macOS), which can be changed or cleared at
`chrome://extensions/shortcuts`. Choosing either is what grants `activeTab`: for
that one invocation, in that one tab, the extension may put the code for the
site into the field you clicked. The grant ends with the invocation, nothing is
left behind in the page, and no code of ours runs there again until you ask
again.

### Which account a site gets

An account can carry websites, set by hand: Edit Account → Websites, or
right-click the account with the page open → **Use on** *that site*. They are
stored as hostnames, `www.` dropped, inside the account record — so password
protection encrypts them, and exports carry them. A website
covers itself and its subdomains, and the most specific one wins: with
`main.com` on one account and `sub1.main.com` on another, sub1.main.com gets
only the second, and main.com or sub2.main.com only the first. An account with
websites is never guessed for any other site.

Websites outrank everything below, and they count even with suggestions
switched off — that setting is about what is learned and guessed, and a site
you typed in is neither. One account on the site is inserted without asking;
several are all pinned at the top of the popup, and inserting picks the one
you used there before, or asks.

Without websites, which account is chosen is deliberately conservative. An account you have
already used *on that site* wins — inserted into a field there, or picked when
this asked you which account the site wanted. Failing that, the site's name has
to match exactly one account. Anything less certain — several plausible
accounts, none at all, or a locked vault — opens the popup and lets you pick,
because these forms often submit themselves on the last digit and a wrong code
spends one of the few attempts the service allows.

A code copied out of the popup is deliberately not treated as evidence about
the site behind it. Codes get copied for things that are not the page at all —
a VPN client, an SSH prompt, a phone — so a copy never displaces the account a
site names, and never authorises inserting anything on its own.

If the field will not take the code — some sites build their inputs in ways no
insertion survives — it is copied to your clipboard instead and a note in the
page says so. The fallback is the point: the worst case is the paste you would
have done anyway.

## Password protection

Password protection is **optional and off by default**. With it off, account
records are stored unencrypted in `chrome.storage.local`, protected by the OS
user account and the Chrome profile — the same model as most authenticator
extensions. With it on:

| Property            | Value                                                          |
|---------------------|----------------------------------------------------------------|
| Cipher              | AES-256-GCM (random 96-bit IV per record)                      |
| Key derivation      | PBKDF2-HMAC-SHA256, 600,000 iterations, 128-bit random salt    |
| Master key          | 256-bit random, generated once; the password only wraps it     |
| Fingerprints        | HMAC-SHA256 under an HKDF subkey of the master key             |
| Unlocked key store  | `chrome.storage.session` (memory only, cleared on browser exit) |
| Auto-lock           | Every open / 5 / 15 / 60 min idle / until browser closes       |

Design notes:

- **Two-level keys.** Data is never encrypted with a password-derived key
  directly. A random master key encrypts the records; PBKDF2 output only wraps
  that master key. Changing the password rewrites 32 bytes rather than
  re-encrypting every record — the bulk rewrite is where data gets lost.
- **Recovery code.** A 20-character code (about 101 bits from the browser's
  random generator) independently wraps the same master key, so
  a forgotten password is recoverable. It is shown once, must be typed back to
  confirm, and is rotated after each use. A reset writes nothing until the
  replacement code has been typed back, so until then the old password and the
  old code both still work.
- **What is encrypted.** The entire account record except its `id` and
  fingerprint — including the service name, so a stolen profile leaks no
  metadata about which services the user has accounts with.
- **Backups too.** IndexedDB snapshots store the already-encrypted records.
  Enabling the vault wipes every pre-existing cleartext copy (local, sync and
  all snapshots) after a decrypt-and-compare round trip verifies the encrypted
  data reads back identically. Verification happens before anything is deleted.
- **Export files** carry their own salt and a password chosen at export time,
  independent of the vault, so a backup stays openable on a machine that has no
  vault configured.

**Threat model.** This protects data at rest: a stolen profile directory, an
infostealer that exfiltrates browser data, or account records reaching Google's
servers through Chrome sync. It does **not** protect against malware running as
the user while the vault is unlocked, or a keylogger capturing the password.

Crypto lives in [`src/utils/crypto.ts`](src/utils/crypto.ts) and
[`src/utils/vault.ts`](src/utils/vault.ts); no cryptographic primitive is
hand-rolled — all of it is WebCrypto.

## Unlocking with a passkey

Available once password protection is on, and off until you add one. A passkey
becomes a **third wrapper around the same master key**, alongside the password
and the recovery code.

| Property           | Value                                                        |
|--------------------|--------------------------------------------------------------|
| Mechanism          | WebAuthn `prf` extension, `eval.first` over a 256-bit stored salt |
| Key derivation     | HKDF-SHA256 over the 32-byte PRF output, `info` = `authenticator-vault-passkey-v1` |
| Relying party      | the extension's own origin; **no host permissions**          |
| User verification  | `required` — presence alone must not release the wrapper     |
| Stored in metadata | credential id, PRF salt, wrapped master key. Never the master key or the PRF output |

Design notes:

- **Additive, never exclusive.** `attachPasskey` only ever adds a wrapper;
  nothing in the codebase removes `wrappedByPassword` or `wrappedByRecovery`. A
  lost passkey costs convenience, not accounts — a passkey-only vault would be a
  new way to destroy every seed.
- **Verified before it is written.** The wrapper is built, unwrapped again and
  compared byte for byte with the key it came from, all in memory. Only a match
  reaches storage, so an authenticator that cannot reproduce its own PRF output
  never leaves behind a wrapper that opens nothing.
- **A password change does not break it.** Only the password wrapper is rebuilt;
  the master key is unchanged, so the passkey keeps working. Covered by a test,
  because the failure would have been silent until the day it mattered.
- **It runs in its own window.** [`src/passkey/`](src/passkey/) is a full
  extension page, opened with `chrome.windows.create({type: 'popup'})` — no
  permission required. Chrome destroys the action popup on focus loss and the
  authenticator prompt takes focus, so the ceremony cannot complete inside the
  popup at all; a window keeps it a dialog rather than an opened tab, and falls
  back to a tab if the window is refused.
- **Uneven platform support is expected.** PRF is solid on Android, Windows 11
  25H2+, macOS 15+ and iOS 18.4+, and absent on Firefox for Android. The setting
  hides itself where the API is missing and reports the case where an
  authenticator declines PRF rather than failing obscurely.
- **The popup listens instead of polling.** The ceremony happens in another
  context, so the popup subscribes to `chrome.storage.onChanged`: a session
  change re-reads the lock state, and a `vault_meta` change re-reads whether a
  passkey is registered. Without this the popup sat on its lock screen with the
  vault already unlocked behind it until it was closed and reopened, and the
  settings panel kept offering to add a passkey that already existed. After a
  successful unlock the ceremony window also tries `chrome.action.openPopup()`
  — best effort, since it needs a user gesture that the biometric prompt may
  have outlived and does not exist before Chrome 127 — and then closes itself.
- **A one-shot hand-off crosses the context boundary.** The ceremony page is a
  separate JS context, and with auto-lock on *every open* the unlocked key is
  deliberately never written to `chrome.storage.session` — so without a hand-off,
  registering a passkey is impossible on that setting and unlocking with one
  silently does nothing. Both were reproduced before the fix. `stageKeyHandoff`
  and `consumeKeyHandoff` pass the key once, under a separate session key, with a
  two-minute expiry; it is deleted on first read, refused when stale, and cleared
  by `lock()`. That keeps what auto-lock *every open* actually promises — the key
  does not outlive the popup that used it — while letting a biometric prompt in
  another window count as the authentication event for exactly one popup.

Implementation: [`src/utils/passkey.ts`](src/utils/passkey.ts) (ceremonies only,
holds no key material) and the passkey functions in
[`src/utils/vault.ts`](src/utils/vault.ts).

## Credential Exchange Format

CXF is the FIDO Alliance's JSON interchange format for credentials. It covers
TOTP secrets as well as passkeys, which makes it the first format this extension
can both write and read that other vendors also speak.

- **Export**: a third option next to the plain and password-protected files.
- **Import**: recognised automatically, so there is no format to choose.
- **The secret** is written as plain RFC 4648 Base32, byte for byte as stored. A
  test asserts the exact string, because a re-encoding bug here produces
  confidently wrong codes rather than a visible failure.
- **Every credential of every item** is examined on import. Password managers
  put a TOTP credential in the same login item as the password; walking only the
  first would drop the 2FA half of the file.
- **One bad row never costs the file.** Unreadable entries are counted and
  reported; the rest import.

CXP, the protocol half of the standard, is deliberately not implemented: it
negotiates provider-to-provider transfer through the operating system, which an
extension cannot do. Implementation: [`src/utils/cxf.ts`](src/utils/cxf.ts).

## Chrome 商店发布

[GitHub Actions 发布指南](docs/releasing.md#chrome-web-store-自动发布) · [隐私政策](PRIVACY.md)

首次在开发者后台创建 Unlisted 条目。后续推送版本标签自动提交审核。普通推送不会发布。
