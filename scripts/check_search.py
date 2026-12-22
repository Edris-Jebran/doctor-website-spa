"""Offline smoke test for the three production documents. Run after npm run build."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
DOMAIN = "https://drjebran.com"
ALTERNATES = {"fa-AF": DOMAIN + "/", "ps-AF": DOMAIN + "/ps/", "en": DOMAIN + "/en/", "x-default": DOMAIN + "/"}
CONTENT = json.loads((ROOT / "src/data/siteContent.json").read_text(encoding="utf8"))


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = {}
        self.text = []
        self.graph = None
        self.script = False
        self.in_body = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.setdefault(tag, []).append(attrs)
        if tag == "body":
            self.in_body = True
        if tag == "script":
            self.script = attrs.get("type", "js")

    def handle_endtag(self, tag):
        if tag == "script":
            self.script = False
        if tag == "body":
            self.in_body = False

    def handle_data(self, text):
        if self.script == "application/ld+json":
            self.graph = json.loads(text)["@graph"]
        elif self.in_body and not self.script:
            self.text.append(text)


def check_page(lang, path):
    data = CONTENT[lang]
    page = Page()
    page.feed(path.read_text(encoding="utf8"))
    tags = page.tags
    code = {"fa": "fa-AF", "ps": "ps-AF", "en": "en"}[lang]
    url = ALTERNATES[code]
    assert tags["html"] == [{"dir": "rtl" if lang != "en" else "ltr", "lang": code}]
    assert len(tags["h1"]) == 1
    assert [a["href"] for a in tags["link"] if a.get("rel") == "canonical"] == [url]
    assert {a["hreflang"]: a["href"] for a in tags["link"] if a.get("rel") == "alternate"} == ALTERNATES
    assert not any("noindex" in a.get("content", "").lower() for a in tags["meta"])
    for key in ("og:image", "twitter:image"):
        image = next(a["content"] for a in tags["meta"] if a.get("property", a.get("name")) == key)
        assert image == DOMAIN + "/images/clinic-" + lang + ".jpg"
        assert (BUILD / image[len(DOMAIN) + 1:]).is_file()
    assert any(a.get("property") == "og:url" and a["content"] == url for a in tags["meta"])
    links = [a["href"] for a in tags["a"]]
    assert {a["hreflang"]: DOMAIN + a["href"] for a in tags["a"] if "hreflang" in a} == {
        key: value for key, value in ALTERNATES.items() if key != "x-default"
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
    assert data["ui"]["consultations"]["answer"] in text
    assert data["brand"]["full"] in text and data["about"]["visit"] in text
    times = {"fa": ["۵:۳۰ عصر", "۸:۰۰ شب"], "ps": ["د مازدیګر ۵:۳۰", "د شپې ۸:۰۰"], "en": ["5:30 PM", "8:00 PM"]}
    assert all(t in text for t in times[lang])
    assert all(p["name"] in text and p["plain"] in text for p in data["procedures"])
    nodes = {n["@type"]: n for n in page.graph}
    doctor = nodes["IndividualPhysician"]
    assert nodes["WebPage"]["mainEntity"]["@id"] == doctor["@id"]
    assert nodes["WebPage"]["url"] == url and nodes["WebPage"]["inLanguage"] == code
    assert doctor["hospitalAffiliation"]["@id"] == nodes["Hospital"]["@id"]
    assert len(doctor["availableService"]) == 22
    assert [item["name"] for item in doctor["availableService"]] == [p["name"] for p in data["procedures"]]
    assert set(nodes["WebSite"]["inLanguage"]) == set(ALTERNATES) - {"x-default"}
    for location in data["locations"]:
        node = nodes["Hospital" if location["type"] == "hospital" else "MedicalClinic"]
        assert node["address"]["streetAddress"] == location["address"]
        assert location["address"] in text and location["name"] in text
        point = "{lat},{lng}".format(**location["coords"])
        assert any("destination=" + point in link for link in links)
        if location["type"] == "hospital":
            assert location["approximatePinNote"] in text
            assert "geo" not in node and "hasMap" not in node
        else:
            assert point in node["hasMap"]
    print("OK", url, code, "HTML, links and structured data")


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
    assert len(urls) == 3 and {u.findtext("s:loc", namespaces=ns) for u in urls} == set(ALTERNATES.values())
    for item in urls:
        assert {a.get("hreflang"): a.get("href") for a in item.findall("x:link", ns)} == ALTERNATES
        for bot in ("OAI-SearchBot", "Googlebot"):
            assert robots.can_fetch(bot, item.findtext("s:loc", namespaces=ns)), bot
    print("OK sitemap, reciprocal alternates and crawler access")
    check_page("fa", BUILD / "index.html")
    check_page("ps", BUILD / "ps/index.html")
    check_page("en", BUILD / "en/index.html")


if __name__ == "__main__":
    main()
