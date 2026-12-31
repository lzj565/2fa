# 身份验证器 privacy policy

身份验证器 generates authentication codes in your browser. This independent extension has no developer account system, advertising, analytics, installation tracking, or developer-operated backup service. The publisher does not sell or use your information for advertising.

## Limited Use

身份验证器's use and transfer of user data is limited to the purposes permitted by the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data), including its Limited Use requirements.

- We use data only to provide or improve the user-facing authentication features described below. Site matching uses the current domain and local counts of account selections, copies and fills to suggest accounts and warn about look-alike sites.
- We limit transfers to those necessary for these features, such as optional sync, user-initiated sharing and manual clock checks, or as otherwise permitted by the policy for security or legal obligations.
- We do not sell user data, use it for advertising or credit decisions, or allow people working on the extension to read personal data except as permitted by the policy. Please use synthetic examples when requesting support.

## Data stored in your browser

The extension stores authenticator secrets, account names, issuers, groups, website associations, settings, and local backup snapshots in your browser profile. Password protection is optional. Without it the extension stores readable account records. Password-protected file exports use their own password. Removing an account may leave earlier copies in snapshots, exported files or other devices. Removing the extension clears its local browser storage. Manage exported files and synced copies separately.

## Browser features and optional transfers

- Site suggestions and phishing warnings use the current hostname and local account usage history. You can turn suggestions off in settings. The extension uses temporary tab access to scan visible QR codes or fill a code when requested. Camera scans and imported files are processed locally.
- Chrome Sync is off by default. If enabled, Chrome sends account records and vault metadata through your Google account. Enable password protection before syncing if you want the extension to encrypt these records. Disabling sync requests removal of the synced copy. Other devices can upload it again.
- A manual clock check contacts Akamai, Time.now and Cloudflare. These providers receive ordinary network information such as your IP address. The extension sends no account records with these requests.
- Help and support links open the upstream Authenticator.sh website. Optional share links contain time-limited codes in the URL fragment. Opening a link loads the upstream website, whose scripts can read the fragment. Share links, exported files, copied codes and transfer QR codes should be treated as confidential.

For privacy questions, contact the publisher through the Chrome Web Store listing. Never include authentication secrets, QR codes, share links, passkeys, backups or recovery codes in a report.
