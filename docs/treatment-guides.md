# Treatment guides

The operation finder links to one patient guide for each of the 22 listed procedures. Each guide has three complete translations. Dari is the default. Pashto and English use the same stable slug under their language prefix.

| Language | Path | Document language |
| --- | --- | --- |
| Dari | `/treatments/<slug>/` | `fa-AF` |
| Pashto | `/ps/treatments/<slug>/` | `ps-AF` |
| English | `/en/treatments/<slug>/` | `en` |

## Preview and check

From the project root with dependencies installed, run the following commands.

```sh
npm test -- --watchAll=false --runInBand
npm run build
python3 scripts/check_search.py
python3 -m http.server 4186 --bind 127.0.0.1 --directory build
```

Open the [Pashto finder](http://127.0.0.1:4186/ps/#surgery) or [an English guide](http://127.0.0.1:4186/en/treatments/hernia-repair/). Rebuild after changes. The React development server only previews the interactive homepage. The build step creates all guide documents and the complete sitemap. Serve the files as a static site with directory indexes. An SPA fallback would incorrectly display the homepage for unknown routes.

## Editing and medical review

1. Match the procedure ID in all three [homepage translations](../src/data/siteContent.json) and the [slug list](../src/data/treatmentSlugs.json). Keep published slugs stable.
2. Edit the [guide entries](../src/data/treatments.json) together. Each contains an explanation, assessment, practical point to discuss and two questions in each language. Choose related IDs for patient relevance. A single relevant link is enough.
3. Check medical statements and urgency against the relevant original references. Each entry lists keys in the [source registry](../src/data/medicalSources.json). The registry includes patient information from AAOS, NHS, NIH and WHO. Labels identify the English publisher and topic. An optional online check, `python3 scripts/check_medical_links.py`, requests these public reference pages only. A successful response cannot establish medical accuracy.
4. Compare anatomy, uncertainty, time and negation across languages. Match each urgent topic to the correct warning in [shared guide text](../src/data/guideUI.json). Urgent advice must appear before appointment actions. Keep consultations and follow-up at the private clinic separate from planned hospital surgery. Never represent the approximate hospital map pin as an exact entrance.
5. Seek clinical and native-language review before publication and when the sources, available care or local details change. No medical reviewer or approval date is asserted by the site.

## Discovery and privacy

[Prerendering](../scripts/prerender.js) produces 69 indexable documents, including three homepages. Real links work without JavaScript. [Guide metadata](../src/seo/treatmentMeta.js) connects a MedicalWebPage to its MedicalProcedure, breadcrumb trail, sources, related pages and the existing local entities. Each page has a self-canonical URL, localized social text and the approved share image for that language.

The HTML and sitemap list all three translations and a Dari x-default for each topic. This follows Google's [localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions) and [crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) guidance. Google's [AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) emphasizes useful, accessible content. The existing crawler policy allows Googlebot and OAI-SearchBot. OpenAI describes [search and training crawlers separately](https://developers.openai.com/api/docs/bots). This feature leaves the existing crawler policy unchanged. Indexing, rankings and answer citations remain up to the providers.

The [static page](../src/seo/TreatmentPage.jsx) uses local fonts, a responsive portrait and a small menu script. Full document navigation keeps the home analytics code out of the guides. The no-referrer policy and neutral appointment links apply in every language. A public topic slug remains visible to the browser and hosting provider. See [analytics boundaries](../ANALYTICS_SETUP.md).

## Verification checklist

- The offline validator checks exact output paths, links and fragments, metadata, reciprocal translations, structured data, sitemap, crawler access, contact destinations, clinic hours, emergency copy, reference links, image inventory and the noindex error page.
- On a narrow phone and desktop, check filters, keyboard access, the menu close button and Escape, direct visits, refresh, back navigation, switching to the same treatment and returning to directions. Check RTL text and local digits. Confirm all guide links and article content remain available with scripts off.
- Inspect network requests. A guide should load only same-origin assets and no analytics. Inspect WhatsApp links without sending a message. Confirm the directions share action uses only the clinic name, address and home locations link.
- After release, check actual HTTP statuses and first-response HTML for each language and a missing URL. Inspect representative canonical URLs and the sitemap in Search Console. Monitor indexing, broken links and aggregate search visibility. Recheck reference destinations and ask a clinician to review changes in source guidance.
