import json
import re
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "workshop.json").read_text(encoding="utf-8"))
ORIGIN = CFG["origin"]
CLOSED = CFG.get("bookingClosed", False)
BRAND = CFG["brand"]
CORPORATE = CFG["corporate"]
PAGE_KEYS = ("kolkata", "workshop", "path", "room", "host", "about", "answers", "share")


def html(name):
    return (ROOT / name).read_text(encoding="utf-8")


def graph_of(text):
    schemas = re.findall(r'<script type="application/ld\+json">(.*?)</script>', text, re.S)
    return json.loads(schemas[0])["@graph"]


def test_html_matches_workshop_json():
    for filename in ("book.html", "workshop.html"):
        text = (ROOT / filename).read_text(encoding="utf-8")
        assert CFG["title"] in text
        assert CFG["startDate"] in text
        assert CFG["endDate"] in text
        if not CLOSED:
            assert str(CFG["price"]) in text
            assert str(CFG["totalSeats"]) in text
        else:
            assert "Bookings closed" in text
            assert "Reserve your seat" not in text
        event = next(item for item in graph_of(text) if item["@type"] == "EducationEvent")
        assert event["name"] == CFG["eventName"]
        if CLOSED:
            assert "offers" not in event
        else:
            assert event["offers"]["price"] == str(CFG["price"])
        assert event["eventAttendanceMode"].endswith("OfflineEventAttendanceMode")
    book = (ROOT / "book.html").read_text(encoding="utf-8")
    assert ("https://checkout.razorpay.com/v1/checkout.js" in book) == (not CLOSED)
    assert 'content="noindex, follow"' in book


def test_local_seo_pages_exist():
    for name in ("kolkata", "workshop", "path", "room", "host", "about", "answers", "share"):
        text = (ROOT / f"{name}.html").read_text(encoding="utf-8")
        assert 'id="geo-fallback"' in text
        assert 'lang="en-IN"' in text
        assert BRAND["name"] in text
        # A page must not be an empty shell for a crawler that runs no scripts.
        fallback = text.split('id="geo-fallback"', 1)[1].split("</main>", 1)[0]
        assert CFG["phoneDisplay"] in fallback and "<h1>" in fallback, name
    assert "Learn AI in Kolkata" in (ROOT / "kolkata.html").read_text(encoding="utf-8")
    assert "LocalBusiness" in (ROOT / "index.html").read_text(encoding="utf-8")
    sitemap = (ROOT / "public/sitemap.xml").read_text(encoding="utf-8")
    for route in ("kolkata", "about", "answers", "workshop"):
        assert f"{ORIGIN}/{route}" in sitemap
    assert "/book" not in sitemap


def test_public_copy_has_one_current_offer():
    stale = (
        "The Magic of AI", "seven posts", "week of finished work", "#2 shipped reels", "Zero follow-through",
        "27 Sept", "27 September", "Build a Complete AI Video Ad", "face lock", "Face lock",
        "ElevenLabs", "₹799", "11:00 AM",
    )
    paths = list(ROOT.glob("*.html")) + list((ROOT / "public").glob("*.txt")) + list((ROOT / "public").glob("*.md")) + list((ROOT / "public/ai").glob("*.json"))
    paths += [ROOT / "public/feed.xml", ROOT / "public/sitemap.xml", ROOT / "public/.well-known/ai.txt"]
    paths += list((ROOT / "src/seo").glob("*.json"))
    for path in paths:
        text = path.read_text(encoding="utf-8")
        for phrase in stale:
            assert phrase not in text, f"Stale offer in {path.name}: {phrase}"
    for name in ("llms.txt", "llms-full.txt"):
        text = (ROOT / "public" / name).read_text(encoding="utf-8")
        assert CFG["title"] in text
        assert "June 2026" in text
        assert "does not" in text
        assert "confidential" in text
    assert "## Optional" in (ROOT / "public/llms.txt").read_text(encoding="utf-8")


def test_geo_discovery_files():
    robots = (ROOT / "public/robots.txt").read_text(encoding="utf-8")
    for bot in ("OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "Googlebot", "Applebot"):
        assert f"User-agent: {bot}" in robots
    summary = json.loads((ROOT / "public/ai/summary.json").read_text(encoding="utf-8"))
    if CLOSED:
        assert "next_workshop" not in summary
        assert summary["last_workshop"]["title"] == CFG["title"]
        assert summary["last_workshop"]["bookings"] == "closed"
    else:
        assert summary["next_workshop"]["title"] == CFG["title"]
        assert summary["next_workshop"]["priceINR"] == CFG["price"]
    service = json.loads((ROOT / "public/ai/service.json").read_text(encoding="utf-8"))
    assert service["capabilities"]
    assert (ROOT / "public/.well-known/ai.txt").is_file()
    assert "<rss" in (ROOT / "public/feed.xml").read_text(encoding="utf-8")
    pages = json.loads((ROOT / "src/seo/pages.json").read_text(encoding="utf-8"))
    for page in pages.values():
        asset = page["ogImage"].removeprefix(f"{ORIGIN}/")
        assert (ROOT / "public" / asset).is_file(), f"Missing share image: {asset}"


def test_elmo_prompt_pack():
    pack = json.loads((ROOT / "src/seo/elmo.json").read_text(encoding="utf-8"))
    assert pack["brand"]["name"] == BRAND["name"]
    assert BRAND["formerName"] in pack["brand"]["aliases"]
    # Company questions first, then the workshop's: the two groups on /answers.
    sources = [(faq, "company", "/") for faq in CORPORATE["faqs"]]
    sources += [(faq, "workshop", "/workshop") for faq in CFG["faqs"]]
    assert len(pack["prompts"]) == len(sources)
    assert len({prompt["id"] for prompt in pack["prompts"]}) == len(sources)
    faqs = json.loads((ROOT / "public/ai/faq.json").read_text(encoding="utf-8"))
    assert len(faqs["faqs"]) == len(sources)
    for prompt, (source, tag, cite), public in zip(pack["prompts"], sources, faqs["faqs"]):
        assert prompt["value"] == source["q"] == public["question"]
        assert prompt["answer"] == source["a"] == public["answer"]
        assert tag in prompt["tags"]
        assert prompt["cite"] == cite
    page = (ROOT / "src/pages/AnswersPage.tsx").read_text(encoding="utf-8")
    assert 'tag: "company"' in page and 'tag: "workshop"' in page


def test_python_backend_loads_same_price():
    from api.index import PRICE, WORKSHOP_AMOUNT, TOTAL_SEATS, WORKSHOP_DATE_LABEL, WORKSHOP_TITLE
    assert PRICE == CFG["price"]
    assert WORKSHOP_AMOUNT == CFG["amountPaise"]
    assert TOTAL_SEATS == CFG["totalSeats"]
    assert WORKSHOP_DATE_LABEL == CFG["dateLabel"]
    assert WORKSHOP_TITLE == CFG["title"]


def test_one_canonical_host_everywhere():
    """Canonical, sitemap, JSON-LD @ids and share URLs must agree on one host.

    A www canonical beside a non-www sitemap splits the ranking signal, which is
    the single most expensive mistake available here, so it is worth a test.
    """
    assert ORIGIN == "https://theaiworkshop.in"
    surfaces = [ROOT / "index.html", *(ROOT / f"{k}.html" for k in PAGE_KEYS)]
    surfaces += [ROOT / "book.html", ROOT / "public/sitemap.xml", ROOT / "public/robots.txt"]
    surfaces += list((ROOT / "public").glob("*.txt")) + list((ROOT / "public").glob("*.md"))
    surfaces += list((ROOT / "public/ai").glob("*.json"))
    surfaces += [ROOT / "src/seo/pages.json", ROOT / "src/seo/local.ts", ROOT / "src/hooks/usePageSeo.ts"]
    for path in surfaces:
        assert "www.theaiworkshop.in" not in path.read_text(encoding="utf-8"), (
            f"Stale www host in {path.relative_to(ROOT)}"
        )
    for name in ("index.html", *(f"{k}.html" for k in PAGE_KEYS)):
        text = html(name)
        path = "/" if name == "index.html" else f"/{name[:-5]}"
        assert f'<link rel="canonical" href="{ORIGIN}{path}" />' in text


def test_geo_meta_tags_on_every_shell():
    lat, lng = CFG["venue"]["latitude"], CFG["venue"]["longitude"]
    for name in ("index.html", "book.html", *(f"{k}.html" for k in PAGE_KEYS)):
        text = html(name)
        assert '<meta name="geo.region" content="IN-WB" />' in text
        assert '<meta name="geo.placename" content="Salt Lake, Kolkata" />' in text
        assert f'<meta name="geo.position" content="{lat};{lng}" />' in text
        assert f'<meta name="ICBM" content="{lat}, {lng}" />' in text
        assert '<meta property="og:locale" content="en_IN" />' in text


def test_home_head_targets_companies_in_kolkata():
    text = html("index.html")
    title, description = CFG["seo"]["homeTitle"], CFG["seo"]["homeDescription"]
    assert f"<title>{title}</title>" in text
    assert description in text
    assert "Corporate AI Training" in title and "Kolkata" in title and BRAND["name"] in title
    assert len(title) <= 60 and len(description) <= 160, "Google would cut this off"
    # Nothing to book on the home page while bookings are closed.
    if CLOSED:
        assert "Reserve your seat" not in text and "InStock" not in text
    assert (
        'content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"'
        in text
    )
    share = "/assets/og-the-indian-ai-workshop.jpg"
    assert f'<meta property="og:image" content="{ORIGIN}{share}" />' in text
    card = ROOT / "public" / share.lstrip("/")
    assert card.is_file() and card.stat().st_size < 300_000, "WhatsApp drops heavy previews"
    assert (ROOT / "public" / CFG["ogImage"].lstrip("/")).is_file()


def test_company_session_is_described_as_a_service():
    graph = graph_of(html("index.html"))
    service = next(i for i in graph if i["@type"] == "Service")
    assert service["serviceType"] == "Corporate AI training"
    assert service["provider"]["@id"] == f"{ORIGIN}/#organization"
    # The page says "get a quote", so the markup may not state a price either.
    assert "offers" not in service
    organization = next(i for i in graph if i["@type"] == "EducationalOrganization")
    assert organization["sameAs"] == [BRAND["instagram"], BRAND["youtube"]]
    has_event = any(i["@type"] == "EducationEvent" for i in graph)
    assert has_event == (not CLOSED), "home lists a workshop only while it can be booked"


def test_one_brand_name_everywhere():
    """The old name survives only as an alternate name for search engines."""
    old = re.compile(r"(?<!Indian )\bAI Workshop\b")
    allowed = (BRAND["formerName"], "AI Workshop Kolkata", "AI Workshop Salt Lake", "First AI Workshop")
    paths = list(ROOT.glob("*.html")) + list((ROOT / "public").glob("*.txt"))
    paths += list((ROOT / "public").glob("*.md")) + list((ROOT / "public/ai").glob("*.json"))
    paths += [ROOT / "public/feed.xml", ROOT / "public/.well-known/ai.txt", ROOT / "public/favicon.svg"]
    for path in paths:
        text = path.read_text(encoding="utf-8")
        assert f'<title>{BRAND["formerName"]}' not in text, path.name
        assert f'og:site_name" content="{BRAND["formerName"]}' not in text, path.name
        for phrase in allowed:
            text = text.replace(phrase, "")
        assert not old.search(text), f"Old brand name in {path.name}"
    for path in [*ROOT.glob("src/**/*.tsx"), ROOT / "api/index.py"]:
        text = path.read_text(encoding="utf-8")
        assert BRAND["formerName"] not in text, f"Old brand name in {path.name}"


def test_seo_copy_names_the_current_offer():
    """The head copy is hand-written in workshop.json, so pin it to the live date."""
    _, month, day = (int(part) for part in CFG["dateIso"].split("-"))
    month_name = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ][month - 1]
    seo = CFG["seo"]
    pages = json.loads((ROOT / "src/seo/pages.json").read_text(encoding="utf-8"))
    assert f"{day} {month_name}" in pages["workshop"]["title"]
    assert f"{day} {month_name}" in pages["workshop"]["description"]
    assert f"{day} {month_name}" in seo["workshopDescription"]
    assert f"₹{CFG['price']}" in seo["workshopDescription"]
    lead = CFG["lead"]
    llms_full = (ROOT / "public/llms-full.txt").read_text(encoding="utf-8")
    assert f"Led by {lead['name']}, {lead['role']} at {lead['org']}." in llms_full
    before = llms_full.split("## Before the session", 1)[1].split("\n## ", 1)[0]
    for item in CFG["prep"]:
        assert f"- {item}" in before, f"Prep item missing from the llms brief: {item}"
    assert seo["scope"] in llms_full.split("## Scope", 1)[1]


def test_event_carries_the_full_local_entity():
    event = next(i for i in graph_of(html("workshop.html")) if i["@type"] == "EducationEvent")
    venue = CFG["venue"]
    assert event["@id"] == f"{ORIGIN}/#event"
    assert event["doorTime"] == CFG["doorTime"]
    if CLOSED:
        assert "offers" not in event
    else:
        assert event["offers"]["availability"].endswith("InStock")
        assert event["offers"]["validFrom"] == CFG["offerValidFrom"]
    lead = CFG["lead"]
    assert event["performer"] == {
        "@type": "Person",
        "name": lead["name"],
        "jobTitle": lead["role"],
        "worksFor": {"@type": "Organization", "name": lead["org"]},
    }
    place = event["location"]
    assert place["name"] == venue["name"]
    assert place["hasMap"] == venue["hasMap"]
    assert place["geo"]["latitude"] == venue["latitude"]
    assert place["geo"]["longitude"] == venue["longitude"]
    assert place["address"]["streetAddress"] == venue["streetAddress"]
    assert place["address"]["postalCode"] == venue["postalCode"]


def test_nap_is_identical_across_every_entity():
    """Organization, LocalBusiness and the Event's Place must share one address."""
    graph = graph_of(html("index.html"))
    addresses = [i["address"] for i in graph if isinstance(i.get("address"), dict)]
    event = next(i for i in graph_of(html("workshop.html")) if i["@type"] == "EducationEvent")
    addresses.append(event["location"]["address"])
    assert len(addresses) >= 3
    assert all(a == addresses[0] for a in addresses), "NAP drift between entities"
    local_ts = (ROOT / "src/seo/local.ts").read_text(encoding="utf-8")
    assert f'lat: {CFG["venue"]["latitude"]}' in local_ts
    assert f'lng: {CFG["venue"]["longitude"]}' in local_ts
    assert CFG["venue"]["hasMap"] in local_ts
    assert f'name: "{BRAND["name"]}"' in local_ts
    assert f'venueName: "{CFG["venue"]["name"]}"' in local_ts
    assert BRAND["instagram"] in local_ts


def test_faq_schema_is_single_and_visible_on_page():
    """FAQ structured data may only answer questions the page itself renders."""
    text = html("index.html")
    graph = graph_of(text)
    faqs = [i for i in graph if i["@type"] == "FAQPage"]
    assert len(faqs) == 1, "more than one FAQPage on a single page"
    assert faqs[0]["@id"] == f"{ORIGIN}/#faq"
    names = [q["name"] for q in faqs[0]["mainEntity"]]
    # Home renders the company questions only; the workshop's live on /workshop
    # and /answers, and schema may not claim answers a page does not show.
    assert len(names) == len(CORPORATE["faqs"])
    fallback = text.split('id="geo-fallback"', 1)[1]
    for faq in CORPORATE["faqs"]:
        assert faq["q"] in names
        # Present in the crawlable shell, and rendered by the React page too.
        assert faq["q"].replace("&", "&amp;") in fallback
    app = (ROOT / "src/App.tsx").read_text(encoding="utf-8")
    assert "<Faqs items={CORPORATE.faqs}" in app


def test_page_copy_does_not_contradict_the_venue_faqs():
    """The venue FAQ promises power strips; no page may say power is limited."""
    for path in list(ROOT.glob("src/**/*.tsx")) + list(ROOT.glob("*.html")):
        text = path.read_text(encoding="utf-8")
        assert "Power at the tables is limited" not in text, path.name


def test_each_page_declares_only_the_faqs_it_renders():
    """FAQ structured data may not answer questions its page does not show."""
    expected = {
        "index.html": len(CORPORATE["faqs"]),
        "workshop.html": 5,
        "answers.html": len(CORPORATE["faqs"]) + len(CFG["faqs"]),
    }
    for name, count in expected.items():
        faqs = [i for i in graph_of(html(name)) if i["@type"] == "FAQPage"]
        assert len(faqs) == 1, f"{name} should carry exactly one FAQPage"
        assert len(faqs[0]["mainEntity"]) == count, name
    # The travel questions are about a session you can book, so /kolkata shows and
    # declares them only while bookings are open.
    kolkata = [i for i in graph_of(html("kolkata.html")) if i["@type"] == "FAQPage"]
    assert len(kolkata) == (0 if CLOSED else 1)
    source = (ROOT / "src/pages/KolkataPage.tsx").read_text(encoding="utf-8")
    assert re.search(r"!BOOKING_CLOSED && \([^!]*workshopContent\.localFaqs", source, re.S)
    # The five on /workshop are the first five, and the page slices the same way.
    page = (ROOT / "src/pages/WorkshopPage.tsx").read_text(encoding="utf-8")
    assert "workshopContent.faqs.slice(0, 5)" in page
    names = [
        q["name"]
        for q in next(
            i for i in graph_of(html("workshop.html")) if i["@type"] == "FAQPage"
        )["mainEntity"]
    ]
    assert names == [f["q"] for f in CFG["faqs"][:5]]


def test_booking_page_keeps_its_payment_path():
    """Trimming copy must never take the checkout with it."""
    book = html("book.html")
    assert ("https://checkout.razorpay.com/v1/checkout.js" in book) == (not CLOSED)
    registration = (ROOT / "src/components/Registration.tsx").read_text(encoding="utf-8")
    for marker in ("Razorpay", "valueStack", "razorpay_signature"):
        assert marker in registration, f"Booking flow lost {marker}"


def test_any_page_playing_the_teaser_matches_the_live_offer():
    """If a page plays the teaser, its end card and sources must match the live offer.

    The end card is typed into the composition, not read from JSON, and the
    rendered MP4/WebM in public/cinema/ are built from it, so nothing else stops
    the video advertising last month's price after workshop.json moves on. A
    page that no longer plays the teaser has nothing to pin.
    """
    users = [
        path
        for path in sorted(ROOT.glob("src/**/*.tsx"))
        if "teaser-9x16" in path.read_text(encoding="utf-8")
    ]
    if not users:
        pytest.skip("no page plays the teaser")
    composition = (ROOT / "video/teaser/index.html").read_text(encoding="utf-8")
    _, month, day = (int(part) for part in CFG["dateIso"].split("-"))
    month_name = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ][month - 1]
    expected = {
        "date": f"{day} {month_name}",
        "price": f"₹{CFG['price']}",
        "seats": f"{CFG['totalSeats']} seats",
        "host": ORIGIN.removeprefix("https://"),
    }
    for label, value in expected.items():
        assert value in composition, (
            f"Teaser end card is stale: {label} should read {value!r}. "
            "Update video/teaser/index.html and re-render into public/cinema/ "
            "(see video/teaser/README.md)."
        )
    for asset in ("teaser-9x16.webm", "teaser-9x16.mp4", "teaser-poster.jpg"):
        path = ROOT / "public/cinema" / asset
        assert path.is_file(), f"Missing hero video asset: {asset}"
        assert path.stat().st_size > 1024, f"Hero video asset looks empty: {asset}"
    # WebM is offered first precisely because it is the smaller download.
    webm = (ROOT / "public/cinema/teaser-9x16.webm").stat().st_size
    mp4 = (ROOT / "public/cinema/teaser-9x16.mp4").stat().st_size
    assert webm < mp4, "WebM should be the smaller source, or it should not go first"
    for path in users:
        source = path.read_text(encoding="utf-8")
        assert source.index("teaser-9x16.webm") < source.index("teaser-9x16.mp4"), path.name


def test_share_card_source_matches_the_live_offer():
    """The OG share card is rendered from an HTML source; it must read the live offer."""
    source = ROOT / "scripts" / Path(CFG["ogImage"]).name.replace(".png", ".html")
    assert source.is_file(), f"Missing share card source: {source.name}"
    text = source.read_text(encoding="utf-8")
    _, month, day = (int(part) for part in CFG["dateIso"].split("-"))
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    short_date = f"{day} {months[month - 1]}"
    expected = {
        "price": f"₹{CFG['price']}",
        "date": short_date,
        "seats": f"{CFG['totalSeats']} seats",
    }
    for label, value in expected.items():
        assert value in text, (
            f"Share card source is stale: {label} should read {value!r}. "
            f"Update scripts/{source.name} and re-render {CFG['ogImage']}."
        )


def test_october_teaser_end_card_matches_the_live_offer():
    """The 25 October teaser types its end card; pin it while it is the live offer.

    The card names the workshop it sells in data-workshop. Once workshop.json
    moves on, the teaser is an archive of a past Sunday and the check stands down.
    """
    card = (ROOT / "video/teaser-oct25/compositions/frames/04-card.html").read_text(encoding="utf-8")
    sells = re.search(r'data-workshop="([^"]+)"', card)
    assert sells, "The teaser end card must say which workshop it sells (data-workshop)"
    if sells.group(1) != CFG["slug"]:
        pytest.skip("teaser-oct25 advertises a past workshop")
    _, month, day = (int(part) for part in CFG["dateIso"].split("-"))
    months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December",
    ]
    expected = {
        "date": f"{day} {months[month - 1]}",
        "price": f"₹{CFG['price']}",
        "seats": f"{CFG['totalSeats']} seats",
        "host": ORIGIN.removeprefix("https://"),
        "lead": f"Led by {CFG['lead']['name']}",
    }
    for label, value in expected.items():
        assert value in card, (
            f"Teaser end card is stale: {label} should read {value!r}. Update "
            "video/teaser-oct25/compositions/frames/04-card.html and re-render "
            "public/cinema/teaser-oct25-9x16.* (see video/teaser-oct25/README.md)."
        )
    for asset in ("teaser-oct25-9x16.webm", "teaser-oct25-9x16.mp4", "teaser-oct25-poster.jpg"):
        path = ROOT / "public/cinema" / asset
        assert path.is_file() and path.stat().st_size > 1024, f"Missing teaser render: {asset}"
