# Dr. Ehsan Jebran Clinic website audit

Three-language release candidate for drjebran.com. The starting point was the existing React site and its 390 px and 1440 px captures. The review follows a patient who needs to choose a location, request an examination and understand the care available. The Pashto changes have been tested locally. No release, listing updates, calls or messages were made for this change.

## What changed, in priority order

| Priority | Finding and patient impact | Implemented change |
| --- | --- | --- |
| Critical | The two addresses came after 22 operations. The hospital address lacked the neighborhood needed to distinguish it from a similarly named facility in Kote Sangi. | The opening screen links to hours and directions. The clinic comes first, followed by Mawla Ali Hospital in Bazar-e-Afshar. Each has its own address, pin, copy action and directions. |
| Critical | The site invited patients to send medical images and made an operation sound like the starting point. | A short appointment inquiry opens in WhatsApp. The user decides whether to send. The clinic offers an examination, advice and follow-up even without a planned operation. The doctor can prescribe medication when appropriate after evaluation. No remote prescription, booking confirmation or response time is promised. |
| High | Repeated buttons crowded the small portrait. The wallpaper and stick figure competed with the doctor. | A single framed portrait, location and specialty lead the page. Contact actions stay together. On phones the fixed bar appears between the two sets of in-page actions. The two addresses and visit questions precede the procedure finder. |
| High | The physician and clinic labels were mixed in search data, with several assumed aliases. | The visible clinic brand is Dr. Ehsan Jebran. Dr. Mohammad Ehsan Wardak is the physician. Titles, headings, local answers, link previews and distinct linked entities follow this split. No additional legal name or alias is inferred. |
| High | Hidden horizontal filters were hard to discover. Most procedure controls referenced panels missing from the document. | All eight body areas and All are visible as wrapping buttons. Selection, count, specialty groups and expansion state have accessible labels. The 10 orthopedic and 12 general procedures keep the original IDs and region assignments. Every link uses the same neutral appointment inquiry for the chosen language. |
| High | External type loading and automatic desktop map requests increased the cost of looking up hours. | Three locally served variable font subsets with licenses, responsive WebP portrait, no empty map panels, and opt-in inline maps on every device. Directions work without loading an embed. |
| Medium | The contact block repeated the prompt above it. Language changes left some sharing metadata stale. | One appointment section follows the list. Language links, browser history and metadata change together. Mobile navigation closes on an outside tap. The X and Escape return focus to the trigger. The header ignores transient focus loss during a WebKit touch. |

## Patient information and trust

| Destination | Purpose and hours | Published coordinates carried forward |
| --- | --- | --- |
| Dr. Ehsan Jebran Clinic, Family Street, Chahrahi Qambar, Kabul · سرک فامیلی‌ها، چهارراهی قمبر، کابل | Private examinations, advice and follow-up. Every day from 5:30 PM to 8:00 PM Kabul time. | 34.53376621853714, 69.0844923124286 |
| Mawla Ali Hospital, Bazar-e-Afshar, Kabul · شفاخانهٔ مولا علی، بازار افشار | Operations. The directions retain the main road from Chahrahi Qambar toward Khushal Khan and Bagh-e Bala, before the Khushal Khan fuel station. | Approximate · 34.53086620344728, 69.10817832799977 |

The owner confirmed the hospital neighborhood and supplied the approximate point from memory. [Hamkaar](https://hamkaar.com/en/company/mawla-ali-hospital-afshar) links to 34.5230517, 69.0909577. [FindHealthClinics](https://www.findhealthclinics.org/AF/Kabul/129310008624630/%D8%B4%D9%81%D8%A7%D8%AE%D8%A7%D9%86%D9%87-%D9%85%D9%88%D9%84%D8%A7%D8%B9%D9%84%DB%8C-%D8%A7%D9%81%D8%B4%D8%A7%D8%B1) identifies the Afshar hospital but links to 34.5309, 69.1101. Both Google Maps links pass directory coordinates as destinations. Neither identifies a verified entrance. The site keeps the original hospital point, warns patients beside the directions in all three languages and suggests calling the clinic. The clinic point is unchanged. Neither entrance was independently verified.

The clinic number is **+93 78 915 8627**. Direct calls use `tel:+93789158627`. WhatsApp uses `wa.me/93789158627` with URL-encoded text. The message follows the selected language.

- سلام داکتر صاحب، برای معاینه در کلینیک چه وقت می‌توانم بیایم؟
- سلام ډاکټر صاحب، د معاینې لپاره څه وخت کلینیک ته درتللی شم؟
- Salaam Dr. Sahib, when could I have an appointment for an examination at your clinic?

The finder keeps selections on the device. Appointment URLs and custom analytics events omit procedure names and body areas. See [analytics scope and limitations](../ANALYTICS_SETUP.md). No analytics property settings were changed.

The clinic share button passes only the clinic name, address and canonical language link ending in `#locations` to the phone’s share sheet. If unavailable, visitors can copy those details or select them manually. Cancelling the sheet leaves the clipboard unchanged. Test the new link again on the public site after release.

### Portrait approval and remaining publication checks

1. The site owner approved the white-coat edit. The [transparent master](assets/dr-wardak-coat.png) is an AI edit of the original photograph. It adds a white coat and teal scrubs and reconstructs facial detail. It is not a new photograph. Both hero images and the [Dari](../public/images/clinic-fa.jpg), [Pashto](../public/images/clinic-ps.jpg) and [English](../public/images/clinic-en.jpg) sharing cards use this edit. The original and comparison are backed up privately outside the current published files. Previous Git revisions may still contain them.
2. Confirm the public clinic and physician labels for use in official listings, current contact details, daily schedule, exceptions and both entrances. The status uses the published schedule in Asia/Kabul, without live attendance or holiday data.
3. The existing history of surgery since the late 1980s and spoken languages remain. University and professional membership claims were omitted pending evidence. The approved operation list is preserved. Have a local clinician review terminology and descriptions in all three languages, particularly the new Pashto and earlier Dari procedure translations. The Pashto copy received a second editorial pass for meaning, time expressions, diagnostic wording and untranslated labels. It has not had native clinical review. No new specialty, testimonial or hospital ownership was inferred.

## Design and access

The portrait sits in a pointed arch with two fine inlay lines and restrained geometric detail. The same shape appears in the sharing cards. Navy and deep teal come from the clinic mark. The bundled Vazirmatn font covers the Arabic-script characters used in Dari and Pashto, with Source Sans 3 for Latin text and Source Serif 4 for English headings. The design uses logical alignment, isolated left-to-right numbers, local time formatting and generous line spacing for both RTL languages. Header, location and procedure controls stay in reading order. The sticky bar clears the 390 × 844 directions view. At 320 px the English directions button takes a separate row.

| Color pair | Contrast |
| --- | --- |
| Navy #0B2A4A on white | 14.54:1 |
| White on teal #00695E | 6.60:1 |
| Slate #415767 on mist #EDF6F5 | 6.86:1 |
| Teal on the darker hero background #C2E3DD | 4.82:1 |
| Navy on mint #71DFC8 | 9.06:1 |

The page includes a skip link, visible focus styles on both backgrounds, labeled navigation and sections, pressed filters, expanded panels, live copy and count feedback, a native visit checklist and reduced motion support. The map buttons disclose named frames. With scripts off, the phone, WhatsApp, directions, language links, answers and all procedure descriptions remain available. Filtering, copy buttons, status updates and inline maps need JavaScript.

## Local search and ChatGPT Search

The primary searches are for an orthopedic or general surgeon in Kabul and a clinic visit near Family Street in Chahrahi Qambar. The hospital location answers a separate question about operations. The visible headings and short answers cover what Dr. Wardak treats, visits without surgery, when and where to see him, and how to request an appointment. No additional neighborhood pages or hidden search copy were added.

- The first HTML response contains the local information, appointment links, 22 procedure names and descriptions, and a distinct title and description for each language. Dari uses `fa-AF` and RTL at `/`, regardless of any previous language choice. Pashto uses `ps-AF` and RTL at `/ps/`. English uses `en` and LTR at `/en/`. All three have self-canonicals and reciprocal alternates including the Dari default. The sitemap contains only those three canonical URLs. Obsolete modification dates were removed. Unknown paths no longer have a blanket success rewrite in `_redirects`. GitHub Pages uses the separate noindex 404 page.
- [IndividualPhysician](https://schema.org/IndividualPhysician) links to MedicalClinic and Hospital through practice and affiliation references. The physician carries the 22 procedures. The clinic carries examination information, phone and hours. The hospital node carries its name and street address. Its approximate coordinates and map URL are omitted to avoid overstating precision. Stable entity IDs link all three localized WebPage nodes to one WebSite and physician.
- The existing wildcard allow rule permits Googlebot and OAI-SearchBot on all three URLs. [OpenAI crawler guidance](https://developers.openai.com/api/docs/bots) distinguishes search crawling from GPTBot training controls. The previous training policy is unchanged. These checks establish local crawlability only. They cannot establish production access, indexing, rankings, recommendations or citations.

### Monitoring after a separately approved release

Check all three live URLs, 404 handling, robots and sitemap responses, HTTP headers, canonical selection and any CDN or firewall restrictions. Validate structured data on the published documents. Inspect all three pages in Search Console and check the sitemap. Compare impressions and clicks by language, neighborhood and specialty over the next four weeks. Where available, inspect access logs for verified crawler requests and aggregate ChatGPT referral traffic. Check mobile field performance and aggregate contact clicks separately from confirmed appointments. If visibility is weak, look first for blocked requests, indexing problems, mismatched location details or unanswered patient questions.

## Verification record

Run from the project root with Node, npm and Python 3. The preview server is local only.

```sh
npm ci
CI=true npm test -- --runInBand
npm run build
python3 scripts/check_search.py
python3 -m http.server 4186 --bind 127.0.0.1 --directory build
```

- **Build and tests** — Production compilation and all three prerenders passed. All 120 tests in 15 suites passed. The existing Browserslist database warning remains. Production builds omit source maps. The offline search script checks the asset list, HTML, links, language metadata, sitemap XML, robot access, JSON-LD relationships, locations and sharing assets.
- **Rendered checks** — Local Playwright Chromium with external requests blocked, in all three languages. Widths of 320, 360, 375, 390, 430, 500, 640, 768, 800, 980, 990, 1024, 1060, 1150, 1200, 1280 and 1440 CSS pixels had no page overflow or visible controls below 44 × 44. Checked keyboard travel, focus visibility, menu Escape, jumping to locations, copy actions, eight filters and reset, disclosure by Space, localized phone and WhatsApp links, language switching and Back. No browser errors. All three paths returned 200 with scripts disabled, no noindex headers and all 22 descriptions visible. Map coordinates and embed toggling were tested locally. No external routing or message delivery was attempted.
- **Touch navigation** — Reproduced X reopening the menu in WebKit with iPhone emulation. After the fix, repeated open and close, focus return, outside taps, Escape, all four navigation links and the procedure accordion passed in WebKit and Chromium in all three languages at 320, 375, 390 and 430 px. No physical phone was used.
- **Accessibility** — axe WCAG 2.1 A/AA rules reported zero violations on initial pages at 390 and 1440 px in all three languages. Keyboard traversal at 390 px found no obscured focus centers. Automated results do not certify compliance. VoiceOver, TalkBack, actual mobile browsers, zoom and slow connections still warrant field checks.
- **Performance** — The build reported 80.02 kB main JS and 7.48 kB CSS after gzip. The 480 px WebP is 33,096 bytes, the 960 px version 92,858 bytes. The master PNG stays outside the public bundle. No external fonts or initial map downloads. Production analytics, cache policies, real network conditions and field Web Vitals were outside this local run.

### Original bilingual redesign captures

| View | Dari | English |
| --- | --- | --- |
| Phone | [390 × 844](previews/fa-phone.png) | [390 × 844](previews/en-phone.png) |
| Desktop | [1440 × 960](previews/fa-desktop.png) | [1440 × 960](previews/en-desktop.png) |
| Directions | [Both destinations](previews/fa-directions.png) | [Both destinations](previews/en-directions.png) |
| Procedure finder | [Keyboard focus](previews/fa-finder.png) | [Keyboard focus](previews/en-finder.png) |
