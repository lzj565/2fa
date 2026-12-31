# 2FA Local privacy policy

2FA Local generates authentication codes in your browser. This independent extension has no developer account system, advertising, analytics, installation tracking, or developer-operated backup service. The publisher does not sell or use your information for advertising.

## Data stored in your browser

The extension stores authenticator secrets, account names, issuers, groups, website associations, settings, and local backup snapshots in your browser profile. Password protection is optional. Without it the extension stores readable account records. Password-protected file exports use their own password. Removing an account may leave earlier copies in snapshots, exported files or other devices. Removing the extension clears its local browser storage. Manage exported files and synced copies separately.

## Browser features and optional transfers

- Site suggestions and phishing warnings use the current hostname and local account usage history. You can turn suggestions off in settings. The extension uses temporary tab access to scan visible QR codes or fill a code when requested. Camera scans and imported files are processed locally.
- Chrome Sync is off by default. If enabled, Chrome sends account records and vault metadata through your Google account. Enable password protection before syncing if you want the extension to encrypt these records. Disabling sync requests removal of the synced copy. Other devices can upload it again.
- A manual clock check contacts Akamai, Time.now and Cloudflare. These providers receive ordinary network information such as your IP address. The extension sends no account records with these requests.
- Help and support links open the upstream Authenticator.sh website. Optional share links contain time-limited codes in the URL fragment. Opening a link loads the upstream website, whose scripts can read the fragment. Share links, exported files, copied codes and transfer QR codes should be treated as confidential.

For privacy questions, contact the publisher through the Chrome Web Store listing. Never include authentication secrets, QR codes, share links, passkeys, backups or recovery codes in a report.
