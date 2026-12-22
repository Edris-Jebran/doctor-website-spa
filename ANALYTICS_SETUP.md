# Clinic analytics

The public site uses the Google tag for basic visit and contact measurement. The browser integration lives in [analytics.js](src/utils/analytics.js). Its measurement ID is a public routing identifier. Keep account credentials out of this project.

## What the site queues

- One page view when the tag starts, then generic contact, language and map actions. These describe clicks, not completed appointments or messages.
- The tag loads on production hosts after the first interaction or a short delay. Local previews and test hosts skip the loader.
- The integration uses the canonical Dari, Pashto or English page address. The loader and custom events skip URLs with query parameters, unknown paths or unrecognized fragments. Known section anchors are omitted from event data.
- The site supplies a blank analytics referrer and sets a no-referrer document policy. The configuration disables Google signals and ad personalization signals.
- The procedure finder keeps selections in React state. It sends no filter or procedure events. All WhatsApp links use the same neutral message for the current language. Patients choose what to share in WhatsApp. The clinic directions share button uses the public name, address and a fixed localized link to the locations section. It queues no custom analytics event.
- Each treatment link opens a separate static document. Guides omit the home application and Google tag. Their only executable script manages the navigation menu. The article address names the public topic, so it can appear in browser history, hosting logs or a link a visitor copies. The site omits the referrer and never adds the guide address to appointment or directions messages.

## Boundaries and external settings

The third-party tag can perform its own collection. The code does not establish which enhanced measurement, cookie, retention, cross-domain, advertising or redaction settings are active. The site has no built-in consent manager. The loading delay is for performance. It does not obtain consent.

An authorized property administrator should review automatic page views, history changes, outbound clicks, site search, form tracking and retention. Disable unnecessary collection, review any applicable consent requirements and use synthetic data for validation. Do not use patient details in page URLs, campaign links or test events. Removing query parameters from analytics does not remove them from the original request to the hosting provider.

## Local checks

Run the unit tests, build the site and run the offline checks in [the audit](docs/redesign-audit.md). Verify that every appointment URL matches the general clinic inquiry in the selected language. Avoid following appointment links during automated testing. These checks do not verify Google's property settings or event delivery.
