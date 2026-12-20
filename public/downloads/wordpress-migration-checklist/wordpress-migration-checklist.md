# WordPress migration checklist

A 20-point checklist for moving a company site off WordPress to a new stack without losing search traffic, content or consent. It assumes a static or mostly static new site, a private copy for review, and a domain switch on one day. Pair it with the redirect map template (`redirect-map-template.csv`).

**How to use it.** Work through the points in order. Mark each Pass, Fail or Not applicable, and write down what you saw, not what the setup is supposed to do. Points 1 to 8 start weeks before launch. Points 9 to 20 are checked again on the private copy the day before the switch.

**Stop rule.** A Fail on point 3, 6, 12, 15 or 18 means search traffic, content or consent can be lost on the day. Do not switch the domain until those pass.

---

## 1. Inventory

**1. Every old URL is in one list.**
Pass if one sheet holds every URL the old site answers: pages, posts, categories, tags, author pages, attachments, feeds and old redirects from plugins. Sources: the sitemap, a crawl, a year of analytics landing pages and a year of search clicks. Fail looks like a list built from the sitemap only, which misses most attachment and tag URLs.

**2. Every URL carries its evidence.**
Pass if each row shows a year of visits and search clicks, and whether other sites link to it. Fail looks like decisions made from page titles.

**3. Every URL has a decision.**
Pass if each row says keep, move, merge or retire, with a reason. Fail looks like "we will redirect everything to the home page", which search engines treat as a soft error.

**4. Old plugin redirects are folded in.**
Pass if the redirects stored in the old site's plugins and server config are exported and merged into the map, so an old chain does not survive as two hops. Fail looks like a new redirect that points at a URL the old site already redirected.

## 2. Redirect map

**5. Permanent, temporary and gone are chosen on purpose.**
Pass if moved pages use a permanent redirect, short-lived moves use a temporary one, and retired pages with no successor answer as gone (410), not with a redirect to an unrelated page. Fail looks like one status code for every row.

**6. Every redirect reaches a live page in one hop.**
Pass if a test follows every rule and fails on a chain, a loop or a target that does not answer 200. Fail looks like a map checked by clicking ten links.

**7. Patterns are tested with real old URLs.**
Pass if every wildcard or pattern rule is tested with at least three real URLs from the inventory, including one with a trailing slash and one with a query string. Fail looks like a pattern that also catches pages it should not.

**8. Media keeps its old address.**
Pass if old file URLs (images and documents linked from other sites, emails and PDFs) still answer, either served at the old path or redirected file by file. Fail looks like broken images in every old newsletter.

## 3. Content

**9. Articles are imported by script.**
Pass if posts are imported by script and compared word for word with the old text, and the import stops on any changed word. Fail looks like copy pasted by hand with a few sentences missing.

**10. Images are resized once, at import.**
Pass if images are converted to a modern format in the sizes the new templates use, and the originals are kept. Fail looks like full-size uploads scaled in the browser.

**11. Legal pages are copied exactly and dated.**
Pass if privacy, cookies and terms pages are copied without edits, and any change after the move is a separate, dated change. Fail looks like a policy reworded during the move with no record.

## 4. Consent and tracking

**12. Nothing optional loads before consent.**
Pass if a test on the private copy, and again on production, records the network requests before any answer to the banner, and none goes to an analytics or ad domain. Fail looks like a banner that is shown while the tags already fire.

**13. No answer counts as no.**
Pass if closing or ignoring the banner leaves optional tracking off, and accept and reject are equally easy to press. Fail looks like a large accept button and a reject link in small grey text.

**14. Consent is stored with a version.**
Pass if the stored answer includes the policy version and an expiry, and a new policy version asks again. Fail looks like an answer that is kept forever.

## 5. Release and rollback

**15. The production build has no editing tools in it.**
Pass if the editor, admin routes and preview helpers exist only on the private copy, and a test fails the build if they appear in production. Fail looks like an admin path that answers on the live domain.

**16. A release is one approved state.**
Pass if production only ever gets a state that built and passed its checks on the private copy first. Fail looks like hot fixes made straight on production.

**17. Rollback is one step and keeps history.**
Pass if you can bring back the previous release in one step, recorded as a new change rather than by rewriting history. Fail looks like a rollback that needs a developer and a forced push.

## 6. Domain switch and after

**18. The old site stays as a private backup.**
Pass if the old site is kept read-only on a private address that search engines cannot index, until the redirect map has run clean for at least a few weeks. Fail looks like the old site deleted on launch day, or still public on a subdomain.

**19. Speed and accessibility are measured the same way before and after.**
Pass if you ran the same tool (Lighthouse, say) on the same pages, on mobile and desktop, before and after, and saved the reports with the date and the tool version. Fail looks like a "much faster" claim with no saved report.

**20. Someone watches the first weeks.**
Pass if one person checks not-found errors, search coverage and the top landing pages every few days for the first month, with the redirect map at hand. Fail looks like a launch with no owner after the switch.

---

## Redirect map columns

The template has one row per old URL. Example rows use a fictional site (`example.test`).

| Column | What goes in |
|---|---|
| `old_url` | Path on the old site |
| `type` | page, post, category, tag, author, attachment, feed, plugin-redirect |
| `visits_12m` | Landing-page visits in the last 12 months |
| `search_clicks_12m` | Search clicks in the last 12 months |
| `linked_from_outside` | yes or no |
| `decision` | keep, move, merge, retire |
| `new_url` | Target path, empty for retire |
| `status` | 301, 302, 410 or 200 for a kept path |
| `pattern` | yes if the rule is a wildcard |
| `reason` | One line on why |
| `test_local` | pass or fail from the local redirect test |
| `test_private_copy` | pass or fail on the private copy |
| `notes` | Anything the next person needs |
