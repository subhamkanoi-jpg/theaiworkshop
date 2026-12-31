import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CFG = json.loads((ROOT / "workshop.json").read_text(encoding="utf-8"))


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def test_no_page_still_sells_september():
    for path in ROOT.glob("src/**/*.tsx"):
        text = path.read_text(encoding="utf-8")
        for phrase in ("27 Sept", "27 September", "filmmaking", "face lock", "Face lock", "finished ad"):
            assert phrase not in text, f"{path.name}: {phrase}"


def test_home_reads_its_copy_from_workshop_json():
    app = read("src/App.tsx")
    for name in (
        "CORPORATE.headline",
        "CORPORATE.sub",
        "CORPORATE.facts",
        "CORPORATE.teams",
        "CORPORATE.steps",
        "CORPORATE.takeaways",
        "CORPORATE.faqs",
        "<QuoteForm",
        "<PastWorkshops",
        "<Reels",
    ):
        assert name in app, name
    assert "teaser-9x16" not in app


def test_home_promises_only_what_the_company_session_is():
    """The session is live demos and questions, in half a day, at their office."""
    corporate = json.dumps(CFG["corporate"], ensure_ascii=False).lower()
    for claim in ("hands-on", "certificate", "online", "guarantee", "₹", "trusted by"):
        assert claim not in corporate, claim
    assert len(CFG["corporate"]["teams"]) == len(CFG["corporate"]["takeaways"]) == 4
    form = read("src/components/QuoteForm.tsx")
    assert "CORPORATE.teamSizes" in form and "/api/quote" in form


def test_drawn_scenes_are_never_passed_off_as_photos():
    """Real photographs sit in junePhotos; everything in /pop/ is drawn or a
    reel cover, and may not be listed there or placed in a photo print."""
    config = read("src/config.ts")
    photos = config[config.index("export const junePhotos") :]
    assert "/meetup1/" in photos and "/pop/" not in photos
    for path in ROOT.glob("src/**/*.tsx"):
        for tag in re.findall(r"<Print\b[^>]*>", path.read_text(encoding="utf-8")):
            assert "/pop/" not in tag, path.name


def test_run_rail_is_sized_from_run():
    rail = read("src/components/RunRail.tsx")
    assert re.search(r"\bRUN\b", rail)
    assert "--run-cols" in rail and "RUN.length" in rail
    page = read("src/pages/WorkshopPage.tsx")
    assert "<RunRail" in page
    # The tiles live in one place; the page must not rebuild them.
    assert "RUN.map" not in page


def test_every_outcome_has_a_spec():
    assert len(CFG["artifactSpecs"]) == len(CFG["outcomes"]) == len(CFG["stages"])
    assert all(":" in outcome for outcome in CFG["outcomes"])


def test_automation_run_stands_still_for_reduced_motion():
    css = read("src/index.css")
    start = css.index(".run-log")
    # Rows are visible unless an animation hides them: no base opacity: 0.
    base = re.search(r"\.run-log li \{([^}]*)\}", css[start:]).group(1)
    assert "opacity: 0" not in base
    reduced = css.index("prefers-reduced-motion: reduce", start)
    block = css[reduced : css.index("\n}\n", reduced)]
    assert ".run-log li" in block and "animation: none" in block


def test_automation_run_builds_once_and_holds():
    """No timer, no re-keying, no fade-out: the log draws in on mount and stays."""
    component = read("src/components/AutomationRun.tsx")
    assert "setInterval" not in component
    assert "setTimeout" not in component
    assert "key={cycle}" not in component
    css = read("src/index.css")
    assert "run-log-cycle" not in css


def test_reply_time_is_the_hourly_poll_not_minutes():
    """The free Make plan polls hourly after Sunday, so the promise is "within the hour"."""
    assert "within minutes" not in json.dumps(CFG)
    assert "within the hour" in CFG["description"]
    assert "within the hour" in CFG["outcomes"][2]
    run = read("src/components/AutomationRun.tsx")
    assert '"12:41"' in run and '"1:00"' in run and "12:04" not in run


def test_gate_term_colour_does_not_outrank_utilities():
    """`.gate-term` is unlayered and comes after @tailwind utilities, so a plain
    `color` on it would beat every text-* class on the element."""
    css = read("src/index.css")
    rule = re.search(r"\n\.gate-term \{([^}]*)\}", css).group(1)
    assert "color:" not in rule
    assert re.search(r":where\(\.gate-term\)\s*\{[^}]*color:", css)


def test_terms_read_the_live_workshop():
    terms = read("src/pages/LegalPages.tsx")
    assert "WORKSHOP_ARTIFACT" in terms and "WORKSHOP_DURATION_LABEL" in terms
    for stale in ("three-hour", "week-of-work", "a laptop if you have one"):
        assert stale not in terms, stale
    # "what you build in it" is its own sentence, not a clause wedged mid-list.
    assert "What you build in it:" in terms


def test_venue_hold_is_released_after_kickoff_everywhere():
    for path in ("src/components/Registration.tsx", "api/index.py", "src/pages/LegalPages.tsx"):
        text = re.sub(r"\s+", " ", read(path))
        assert "15 minutes before" not in text, path
    assert "15 minutes after" in read("src/components/Registration.tsx")
    assert "15 minutes after" in read("api/index.py")
