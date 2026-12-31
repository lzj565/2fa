// Outward links that appear in more than one screen, kept in one place so a
// renamed page is a single edit rather than a grep.

/**
 * The site's language for an interface language.
 *
 * The site is written in twenty languages and Traditional Chinese is not one of
 * them: its pages for a `zh-TW` interface are the `zh` ones, not a 404.
 */
export function siteLanguage(language: string): string {
  return language.split('-')[0];
}

/**
 * The help page, in the reader's own language.
 *
 * The answers used to ship inside the extension — thirteen entries in twenty
 * languages, around 8 KB of prose per language, carried by every popup open to
 * serve a panel most people never touch. On the site they are fetched once by
 * whoever actually has a question, and they can be found by search besides.
 *
 * `anchor` is an id from the page's question list. Two of them are load-bearing:
 * `time-sync` is where the clock warning sends people, and `password-protection`
 * is linked from the vault settings. Both are also anchors in a version of the
 * extension already installed on machines we cannot update, so the page must
 * keep answering to them.
 */
export function helpUrl(language: string, anchor?: string): string {
  // www, not the apex, and no /en for English: the apex redirects to www and
  // /en/faq redirects to /faq, and the site declares itself at the redirect
  // destination in every canonical and hreflang. Sending people through a
  // redirect also drops the fragment in some clients, which would land someone
  // who clicked "how do I fix this?" at the top of the page instead of on the
  // answer — and every anchor this function takes is exactly that case.
  const site = siteLanguage(language);
  const path = site === 'en' ? '/faq' : `/${site}/faq`;
  return `https://www.authenticator.sh${path}${anchor ? `#${anchor}` : ''}`;
}
