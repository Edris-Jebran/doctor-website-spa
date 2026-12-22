"""Offline smoke test for homepage and treatment documents. Run after npm run build."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
DOMAIN = "https://drjebran.com"
ALTERNATES = {"fa-AF": DOMAIN + "/", "ps-AF": DOMAIN + "/ps/", "en": DOMAIN + "/en/", "x-default": DOMAIN + "/"}
CODES = {"fa": "fa-AF", "ps": "ps-AF", "en": "en"}


def load(name):
    return json.loads((ROOT / "src/data" / (name + ".json")).read_text(encoding="utf8"))


CONTENT = load("siteContent")
GUIDES = load("treatments")
SLUGS = load("treatmentSlugs")
SOURCES = load("medicalSources")
LABELS = load("guideUI")


def alternates(key):
    suffix = f"treatments/{SLUGS[key]}/" if key else ""
    return {code: home + suffix for code, home in ALTERNATES.items()}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.text = []
        self.title = ""
        self.heading = ""
        self.field = None
        self.graph = None
        self.script = False
        self.in_body = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.setdefault(tag, []).append(attrs)
        if tag in ("title", "h1"):
            self.field = "title" if tag == "title" else "heading"
        if tag == "body":
            self.in_body = True
        if tag == "script":
            self.script = attrs.get("type", "js")

    def handle_endtag(self, tag):
        if tag in ("title", "h1"):
            self.field = None
        if tag == "script":
            self.script = False
        if tag == "body":
            self.in_body = False

    def handle_data(self, text):
        if self.field:
            setattr(self, self.field, getattr(self, self.field) + text)
        if self.script == "application/ld+json":
            self.graph = json.loads(text)["@graph"]
        elif self.in_body and not self.script:
            self.text.append(text)


def check_page(lang, key, page):
    data = CONTENT[lang]
    tags = page.tags
    code = CODES[lang]
    translations = alternates(key)
    url = translations[code]
    assert tags["html"] == [{"dir": "rtl" if lang != "en" else "ltr", "lang": code}]
    assert len(tags["h1"]) == 1
    assert [a["href"] for a in tags["link"] if a.get("rel") == "canonical"] == [url]
    alternate_links = [a for a in tags["link"] if a.get("rel") == "alternate"]
    assert len(alternate_links) == 4 and {a["hreflang"]: a["href"] for a in alternate_links} == translations
    meta = {m.get("property", m.get("name")): m.get("content") for m in tags["meta"]}
    assert page.title == meta["og:title"] == meta["twitter:title"]
    assert meta["og:description"] == meta["description"] == meta["twitter:description"]
    assert meta["og:type"] == ("article" if key else "website")
    assert not any("noindex" in a.get("content", "").lower() for a in tags["meta"])
    for tag in ("og:image", "twitter:image"):
        image = next(a["content"] for a in tags["meta"] if a.get("property", a.get("name")) == tag)
        assert image == DOMAIN + "/images/clinic-" + lang + ".jpg"
        assert (BUILD / image[len(DOMAIN) + 1:]).is_file()
    assert any(a.get("property") == "og:url" and a["content"] == url for a in tags["meta"])
    links = [a["href"] for a in tags["a"]]
    assert {a["hreflang"]: DOMAIN + a["href"] for a in tags["a"] if "hreflang" in a} == {
        tag: value for tag, value in translations.items() if tag != "x-default"
    }
    locales = {"fa": "fa_AF", "ps": "ps_AF", "en": "en_US"}
    assert [m["content"] for m in tags["meta"] if m.get("property") == "og:locale"] == [locales[lang]]
    assert {m["content"] for m in tags["meta"] if m.get("property") == "og:locale:alternate"} == set(locales.values()) - {locales[lang]}
    assert "tel:+93789158627" in links
    assert any(m.get("name") == "referrer" and m["content"] == "no-referrer" for m in tags["meta"])
    whatsapp = [urlsplit(link) for link in links if link.startswith("https://wa.me/")]
    assert whatsapp
    for link in whatsapp:
        assert link.path == "/" + data["contact"]["whatsapp"]
        assert parse_qs(link.query) == {"text": [data["contact"]["whatsappMessage"]]}
    assert data["hero"]["imageUrl"] in [img["src"].lstrip("/") for img in tags["img"]]
    assert (BUILD / data["hero"]["imageUrl"]).is_file()
    for img in tags["img"]:
        assert (BUILD / img["src"].lstrip("/")).is_file()
    text = " ".join(page.text)
    assert data["brand"]["full"] in text
    times = {"fa": ["۵:۳۰ عصر", "۸:۰۰ شب"], "ps": ["د مازدیګر ۵:۳۰", "د شپې ۸:۰۰"], "en": ["5:30 PM", "8:00 PM"]}
    assert all(t in text for t in times[lang])
    nodes = {n["@type"]: n for n in page.graph}
    doctor = nodes["IndividualPhysician"]
    clinic = nodes["MedicalClinic"]
    assert doctor["name"] == data["brand"]["full"] != clinic["name"]
    assert clinic["areaServed"] == {"@type": "City", "name": "Kabul" if lang == "en" else "کابل"}
    assert {ref["@id"] for ref in doctor["practicesAt"]} == {clinic["@id"], nodes["Hospital"]["@id"]}
    assert doctor["hospitalAffiliation"]["@id"] == nodes["Hospital"]["@id"]
    assert set(nodes["WebSite"]["inLanguage"]) == set(CODES.values())
    web = nodes["MedicalWebPage" if key else "WebPage"]
    assert web["url"] == url and web["inLanguage"] == code
    assert web["name"] == page.title and web["description"] == meta["description"]
    hours = nodes["MedicalClinic"]["openingHoursSpecification"][0]
    assert len(hours["dayOfWeek"]) == 7 and hours["opens"] == data["hours"]["open"]
    assert hours["closes"] == data["hours"]["close"]
    if key:
        check_guide(lang, key, page, nodes, web, url, text, links)
    else:
        assert web["mainEntity"]["@id"] == doctor["@id"]
        assert page.heading == doctor["name"] and doctor["name"] in page.title
        assert doctor["name"] in meta["description"]
        assert data["hero"]["guides"] in text
        assert any(a["href"] == "#surgery" and "guide-jump" in a.get("class", "").split() for a in tags["a"])
        assert data["ui"]["consultations"]["answer"] in text and data["about"]["visit"] in text
        assert all(p["name"] in text and p["plain"] in text for p in data["procedures"])
        assert [item["name"] for item in doctor["availableService"]] == [p["name"] for p in data["procedures"]]
        expected = {alternates(p["id"])[code] for p in data["procedures"]}
        assert {item["url"] for item in doctor["availableService"]} == expected
        anchors = [DOMAIN + link for link in links if "/treatments/" in link]
        assert len(anchors) == 22 and set(anchors) == expected
    for location in data["locations"]:
        node = nodes["Hospital" if location["type"] == "hospital" else "MedicalClinic"]
        assert node["address"]["streetAddress"] == location["address"]
        if not key or location["type"] == "clinic":
            assert location["address"] in text and location["name"] in text
        point = "{lat},{lng}".format(**location["coords"])
        if not key:
            assert any("destination=" + point in link for link in links)
        if location["type"] == "hospital":
            assert location["approximatePinNote"] in text
            assert "geo" not in node and "hasMap" not in node
        else:
            assert point in node["hasMap"]


def check_guide(lang, key, page, nodes, web, url, text, links):
    guide = GUIDES[key]
    copy = guide[lang]
    ui = LABELS[lang]
    home = ALTERNATES[CODES[lang]]
    name = next(p["name"] for p in CONTENT[lang]["procedures"] if p["id"] == key)
    assert page.heading == name == nodes["MedicalProcedure"]["name"]
    assert name in page.title and ui["place"] in page.title and ui["location"] in web["description"]
    assert nodes["MedicalProcedure"]["url"] == url
    assert web["mainEntity"]["@id"] == nodes["MedicalProcedure"]["@id"]
    assert nodes["IndividualPhysician"]["availableService"] == [web["mainEntity"]]
    crumbs = nodes["BreadcrumbList"]
    assert web["breadcrumb"]["@id"] == crumbs["@id"]
    assert [entry["item"] for entry in crumbs["itemListElement"]] == [home, home + "#surgery", url]
    assert home[len(DOMAIN):] + "#surgery" in links and home[len(DOMAIN):] + "#locations" in links
    for field in ("consult", "planned", "location", "clinic", "now", guide["notice"]):
        assert ui[field] in text
    assert all(t in text for t in (copy["answer"], copy["assessment"], copy["discuss"], *copy["questions"]))
    assert web["citation"] == [SOURCES[source]["url"] for source in guide["sources"]]
    for source in guide["sources"]:
        assert SOURCES[source]["url"] in links and SOURCES[source]["label"] in text
    assert web["relatedLink"] == [alternates(other)[CODES[lang]] for other in guide["related"]]
    assert all(related[len(DOMAIN):] in links for related in web["relatedLink"])
    scripts = [s.get("src") for s in page.tags["script"] if s.get("type") != "application/ld+json"]
    assert scripts == ["/guide-menu.js"]
    for a in page.tags["a"]:
        if a["href"].startswith("https://"):
            assert "noreferrer" in a.get("rel", "").split()


def parse(path):
    page = Page()
    page.feed(path.read_text(encoding="utf8"))
    page.close()
    return page


def main():
    assert not list(BUILD.rglob("*.map")), "Source maps must stay out of the public build"
    for path in BUILD.rglob("*"):
        if path.suffix in {".js", ".css"}:
            assert "sourceMappingURL=" not in path.read_text(encoding="utf8"), path
    expected_images = {
        "clinic-en.jpg", "clinic-fa.jpg", "clinic-ps.jpg", "dr-wardak-480.webp", "dr-wardak-960.webp",
        "logo-full.png", "logo-full.webp", "logo-mark.png", "logo-mark.webp",
    }
    assert {p.name for p in (BUILD / "images").iterdir()} == expected_images
    assert not list(BUILD.glob("*.jpg")), "Review unapproved top-level photos"
    print("OK approved images and no source maps")
    lines = (BUILD / "robots.txt").read_text().splitlines()
    robots = RobotFileParser()
    robots.parse(lines)
    assert DOMAIN + "/sitemap.xml" in robots.site_maps()
    tree = ElementTree.parse(BUILD / "sitemap.xml")
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9", "x": "http://www.w3.org/1999/xhtml"}
    urls = tree.findall("s:url", ns)
    assert len(SLUGS) == 22 and set(SLUGS) == set(GUIDES)
    routes = {alternates(key)[code]: (lang, key) for lang, code in CODES.items() for key in [None, *SLUGS]}
    assert len(routes) == len(urls) == 69
    assert {u.findtext("s:loc", namespaces=ns) for u in urls} == set(routes)
    for item in urls:
        url = item.findtext("s:loc", namespaces=ns)
        _, key = routes[url]
        alt = item.findall("x:link", ns)
        assert len(alt) == 4 and {a.get("hreflang"): a.get("href") for a in alt} == alternates(key)
        for bot in ("OAI-SearchBot", "Googlebot"):
            assert robots.can_fetch(bot, url), (bot, url)
    print("OK sitemap, reciprocal alternates and crawler access")
    paths = {url: BUILD / url[len(DOMAIN)+1:] / "index.html" for url in routes}
    assert set(BUILD.rglob("*.html")) == {*paths.values(), BUILD / "404.html"}
    error = parse(BUILD / "404.html")
    assert any(m.get("content") == "noindex" for m in error.tags["meta"])
    assert {DOMAIN + a["href"] for a in error.tags["a"]} == set(ALTERNATES.values())
    pages = {url: parse(path) for url, path in paths.items()}
    ids = {url: {a["id"] for tags in page.tags.values() for a in tags if "id" in a} for url, page in pages.items()}
    assert len({page.title for page in pages.values()}) == len(routes)
    assert len({node["description"] for page in pages.values() for node in page.graph
                if node["@type"] in ("MedicalWebPage", "WebPage")}) == len(routes)
    for url, page in pages.items():
        try:
            check_page(*routes[url], page)
            for a in page.tags["a"]:
                target, _, fragment = urljoin(url, a["href"]).partition("#")
                if target.startswith(DOMAIN + "/"):
                    assert target in routes and (not fragment or fragment in ids[target]), a["href"]
        except AssertionError:
            print("Check failed for", url)
            raise
    print(f"OK {len(routes)} pages, localized static copy, schema, privacy, links and 404")


if __name__ == "__main__":
    main()
