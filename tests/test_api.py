import html
import os

import pytest
from datetime import datetime, timedelta, timezone

os.environ.setdefault("RAZORPAY_KEY_ID", "rzp_test_dummy")
os.environ.setdefault("RAZORPAY_KEY_SECRET", "dummysecretvalue")
os.environ.setdefault("ADMIN_ACCESS_KEY", "test-admin-key")

from fastapi.testclient import TestClient
from api import index as booking

from api.index import (
    PREP,
    WORKSHOP_AMOUNT,
    WORKSHOP_DATE_LABEL,
    WORKSHOP_KEY,
    WORKSHOP_SLUG,
    WORKSHOP_TITLE,
    TOTAL_SEATS,
    app,
    confirm_registration,
    order_takes_seat,
    send_confirmation_email,
)


client = TestClient(app)


@pytest.fixture(autouse=True)
def future_workshop(monkeypatch):
    # Payment behavior tests must not depend on the production event date.
    monkeypatch.setitem(booking.W, "bookingClosed", False)
    monkeypatch.setitem(
        booking.W, "startDate", (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()
    )


@pytest.mark.parametrize("path", ["/api/create-order", "/api/reserve"])
@pytest.mark.parametrize("reason", ["archived", "expired", "missing", "malformed", "naive"])
def test_closed_workshop_does_not_contact_razorpay(path, reason, monkeypatch):
    if reason == "archived":
        monkeypatch.setitem(booking.W, "bookingClosed", True)
    else:
        starts = {
            "expired": "2026-10-25T12:00:00+05:30",
            "missing": None,
            "malformed": "not-a-date",
            "naive": "2999-01-01T12:00:00",
        }
        monkeypatch.setitem(booking.W, "startDate", starts[reason])

    def no_client():
        pytest.fail("closed workshop contacted Razorpay")

    monkeypatch.setattr(booking, "get_client", no_client)
    response = client.post(path, json={
        "name": "Example Tester", "email": "tester@example.com", "phone": "9830715557"
    })
    assert response.status_code == 409
    assert response.json() == {"detail": "Bookings for this workshop are closed."}



class FakeOrderAPI:
    def __init__(self, store):
        self.store = store

    def create(self, payload):
        order = {
            "id": f"order_{len(self.store) + 1}",
            "amount": payload["amount"],
            "currency": payload.get("currency", "INR"),
            "status": "created",
            "notes": dict(payload.get("notes") or {}),
            "created_at": 1_700_000_000,
        }
        self.store.append(order)
        return order

    def all(self, params):
        skip = int(params.get("skip") or 0)
        count = int(params.get("count") or 100)
        return {"items": self.store[skip : skip + count]}

    def fetch(self, order_id):
        for order in self.store:
            if order["id"] == order_id:
                return order
        raise RuntimeError("missing order")

    def edit(self, order_id, payload):
        for order in self.store:
            if order["id"] == order_id:
                order["notes"] = dict(payload.get("notes") or {})
                return order
        raise RuntimeError("missing order")


class FakeUtility:
    def verify_payment_signature(self, payload):
        if payload.get("razorpay_signature") == "bad":
            import razorpay

            raise razorpay.errors.SignatureVerificationError("bad")

    def verify_webhook_signature(self, body, signature, secret):
        if signature != "good-sig":
            raise ValueError("bad webhook")


class FakePaymentAPI:
    def fetch(self, payment_id):
        return {
            "id": payment_id,
            "order_id": "order_1",
            "amount": WORKSHOP_AMOUNT,
            "status": "captured",
        }


class FakeClient:
    def __init__(self, store=None):
        self.store = store if store is not None else []
        self.order = FakeOrderAPI(self.store)
        self.utility = FakeUtility()
        self.payment = FakePaymentAPI()


def test_health_does_not_leak_credentials():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"ok": True}
    assert "razorpay" not in res.text.lower()
    assert "secret" not in res.text.lower()


def test_retired_endpoints_are_gone():
    for path in ("/api/register", "/api/apply", "/api/interest"):
        assert client.post(path, json={}).status_code == 404


def test_become_host_requires_name_and_phone():
    res = client.post("/api/become-host", json={})
    assert res.status_code == 400


def test_become_host_accepts_a_captain(monkeypatch):
    sent = []

    def fake_admin(name, email, phone, payment_id=""):
        sent.append((name, phone, payment_id))
        return True

    monkeypatch.setattr("api.index.send_admin_notification", fake_admin)
    res = client.post(
        "/api/become-host",
        json={
            "name": "Ada Lovelace",
            "phone": "9830715557",
            "use_case": "Captain a table",
            "workshop_date": "2026-09-27",
        },
    )
    assert res.status_code == 200
    assert res.json()["ok"] is True
    assert sent[0][0] == "Ada Lovelace"


QUOTE = {
    "name": "Ada Lovelace",
    "phone": "98307 15557",
    "company": "Example & Sons",
    "team_size": "10–25",
}


def _capture_mail(monkeypatch, sends=True):
    sent = []

    def fake_send(msg, _smtp_email, _smtp_password, to_addr):
        sent.append((msg, to_addr))
        return sends

    monkeypatch.setattr("api.index._smtp", lambda: ("from@example.com", "pw"))
    monkeypatch.setattr("api.index._send", fake_send)
    return sent


def test_quote_request_reaches_the_team(monkeypatch):
    monkeypatch.delenv("ADMIN_EMAIL", raising=False)
    # A company can ask while the public workshop is closed.
    monkeypatch.setitem(booking.W, "bookingClosed", True)
    sent = _capture_mail(monkeypatch)
    res = client.post("/api/quote", json=QUOTE)
    assert res.status_code == 200 and res.json() == {"ok": True}
    msg, to_addr = sent[0]
    assert to_addr == booking.SUPPORT_EMAIL
    body = msg.get_payload()[0].get_payload(decode=True).decode("utf-8")
    for value in ("Ada Lovelace", "98307 15557", "Example &amp; Sons", "10–25"):
        assert value in body


@pytest.mark.parametrize(
    "change",
    [{"name": " "}, {"company": ""}, {"phone": "12345"}, {"team_size": "everyone"}, {"team_size": ""}],
)
def test_quote_request_rejects_incomplete_details(change, monkeypatch):
    sent = _capture_mail(monkeypatch)
    res = client.post("/api/quote", json={**QUOTE, **change})
    assert res.status_code == 400
    assert sent == []


@pytest.mark.parametrize("smtp", ["missing", "failing"])
def test_quote_request_never_thanks_someone_it_lost(smtp, monkeypatch):
    if smtp == "missing":
        monkeypatch.setattr("api.index._smtp", lambda: None)
    else:
        _capture_mail(monkeypatch, sends=False)
    res = client.post("/api/quote", json=QUOTE)
    assert res.status_code == 503
    assert booking.PHONE_DISPLAY in res.json()["detail"]


def test_quote_request_cannot_inject_html_or_headers(monkeypatch):
    sent = _capture_mail(monkeypatch)
    res = client.post(
        "/api/quote",
        json={**QUOTE, "name": "<img src=x>", "company": "Acme\r\nBcc: someone@example.com"},
    )
    assert res.status_code == 200
    msg, _ = sent[0]
    assert msg["Bcc"] is None
    assert "\n" not in msg["Subject"] and "\r" not in msg["Subject"]
    body = msg.get_payload()[0].get_payload(decode=True).decode("utf-8")
    assert "<img src=x>" not in body and "&lt;img src=x&gt;" in body


def test_team_sizes_match_the_form():
    import json
    from pathlib import Path

    cfg = json.loads((Path(__file__).resolve().parent.parent / "workshop.json").read_text(encoding="utf-8"))
    assert booking.TEAM_SIZES == cfg["corporate"]["teamSizes"] == booking._FALLBACK["corporate"]["teamSizes"]
    assert booking.BRAND == cfg["brand"]["name"]


def test_create_order_uses_server_amount(monkeypatch):
    fake = FakeClient()
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/create-order",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557", "amount": 100},
    )
    assert res.status_code == 200
    assert fake.store[0]["amount"] == WORKSHOP_AMOUNT
    assert res.json()["amount"] == WORKSHOP_AMOUNT
    assert fake.store[0]["notes"]["hold"] == "online"


def test_create_order_rejects_bad_email(monkeypatch):
    fake = FakeClient()
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/create-order",
        json={"name": "Ada", "email": "not-an-email", "phone": "9830715557"},
    )
    assert res.status_code == 400
    assert fake.store == []


def test_reserve_enforces_capacity(monkeypatch):
    full = [
        {
            "id": f"order_{i}",
            "status": "paid",
            "notes": {"email": f"p{i}@x.com", "hold": "online", "workshop": WORKSHOP_KEY},
        }
        for i in range(TOTAL_SEATS)
    ]
    fake = FakeClient(full)
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/reserve",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557"},
    )
    assert res.status_code == 409


def test_reserve_blocks_duplicate_email(monkeypatch):
    existing = [
        {
            "id": "order_1",
            "status": "created",
            "notes": {
                "email": "ada@example.com",
                "hold": "venue",
                "name": "Ada",
                "workshop": WORKSHOP_KEY,
            },
        }
    ]
    fake = FakeClient(existing)
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/reserve",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557"},
    )
    assert res.status_code == 409


def test_verify_rejects_bad_signature(monkeypatch):
    monkeypatch.setitem(booking.W, "bookingClosed", True)
    fake = FakeClient()
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/verify-payment",
        json={
            "razorpay_order_id": "order_1",
            "razorpay_payment_id": "pay_1",
            "razorpay_signature": "bad",
        },
    )
    assert res.status_code == 400


def test_verify_confirms_valid_payment(monkeypatch):
    monkeypatch.setitem(booking.W, "bookingClosed", True)
    store = [
        {
            "id": "order_1",
            "status": "paid",
            "amount": WORKSHOP_AMOUNT,
            "notes": {"name": "Ada", "email": "ada@example.com", "phone": "9830715557", "hold": "online"},
        }
    ]
    fake = FakeClient(store)
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    monkeypatch.setattr("api.index.send_confirmation_email", lambda *a, **k: True)
    monkeypatch.setattr("api.index.send_admin_notification", lambda *a, **k: True)
    res = client.post(
        "/api/verify-payment",
        json={
            "razorpay_order_id": "order_1",
            "razorpay_payment_id": "pay_1",
            "razorpay_signature": "good",
        },
    )
    assert res.status_code == 200
    assert res.json()["status"] == "registered"
    assert store[0]["notes"]["confirmed"] == "1"


def test_webhook_requires_secret(monkeypatch):
    monkeypatch.setitem(booking.W, "bookingClosed", True)
    monkeypatch.delenv("RAZORPAY_WEBHOOK_SECRET", raising=False)
    res = client.post("/api/razorpay-webhook", content=b"{}", headers={"X-Razorpay-Signature": "x"})
    assert res.status_code == 503


def test_webhook_accepts_captured_payment(monkeypatch):
    monkeypatch.setitem(booking.W, "bookingClosed", True)
    store = [
        {
            "id": "order_1",
            "status": "paid",
            "amount": WORKSHOP_AMOUNT,
            "notes": {"name": "Ada", "email": "ada@example.com", "phone": "9830715557"},
        }
    ]
    fake = FakeClient(store)
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", "whsec")
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    monkeypatch.setattr("api.index.send_confirmation_email", lambda *a, **k: True)
    monkeypatch.setattr("api.index.send_admin_notification", lambda *a, **k: True)
    body = {
        "event": "payment.captured",
        "payload": {
            "payment": {
                "entity": {
                    "id": "pay_1",
                    "order_id": "order_1",
                    "amount": WORKSHOP_AMOUNT,
                }
            }
        },
    }
    import json

    res = client.post(
        "/api/razorpay-webhook",
        content=json.dumps(body),
        headers={"X-Razorpay-Signature": "good-sig"},
    )
    assert res.status_code == 200
    assert store[0]["notes"]["confirmed"] == "1"


def test_admin_requires_header():
    assert client.get("/api/admin/data").status_code == 403
    assert client.get("/api/admin/data", headers={"X-Admin-Key": "wrong"}).status_code == 403


def test_admin_data_with_key(monkeypatch):
    fake = FakeClient(
        [
            {
                "id": "order_1",
                "status": "paid",
                "amount": WORKSHOP_AMOUNT,
                "created_at": 1_700_000_000,
                "notes": {
                    "name": "Ada",
                    "email": "ada@example.com",
                    "phone": "9830715557",
                    "workshop": WORKSHOP_KEY,
                },
            }
        ]
    )
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.get("/api/admin/data", headers={"X-Admin-Key": "test-admin-key"})
    assert res.status_code == 200
    assert res.json()["total"] == 1
    assert res.json()["rows"][0]["email"] == "ada@example.com"
    assert res.json()["workshop_title"] == WORKSHOP_TITLE
    assert res.json()["workshop_date"] == WORKSHOP_DATE_LABEL


def test_order_takes_seat():
    mine = {"workshop": WORKSHOP_KEY}
    assert order_takes_seat({"status": "paid", "notes": dict(mine)})
    assert order_takes_seat({"status": "created", "notes": {**mine, "hold": "venue"}})
    assert not order_takes_seat({"status": "created", "notes": {**mine, "hold": "online"}})
    assert not order_takes_seat({"status": "cancelled", "notes": {**mine, "hold": "venue"}})


def test_order_takes_seat_only_for_this_workshop():
    mine = {"workshop": WORKSHOP_KEY}
    assert order_takes_seat({"status": "paid", "notes": dict(mine)})
    assert order_takes_seat({"status": "created", "notes": {**mine, "hold": "venue"}})
    assert not order_takes_seat({"status": "paid", "notes": {"workshop": "ai-video-ad-from-scratch"}})
    assert not order_takes_seat({"status": "paid", "notes": {}})  # legacy, pre-tagging orders
    assert not order_takes_seat(
        {"status": "created", "notes": {"workshop": "ai-video-ad-from-scratch", "hold": "venue"}}
    )


def test_order_tagged_with_the_bare_slug_does_not_take_a_seat():
    """Seats are scoped by slug and date; a slug alone is not this session."""
    assert WORKSHOP_KEY != WORKSHOP_SLUG
    assert WORKSHOP_KEY.startswith(WORKSHOP_SLUG + "@")
    bare = {"workshop": WORKSHOP_SLUG}
    assert not order_takes_seat({"status": "paid", "notes": dict(bare)})
    assert not order_takes_seat({"status": "created", "notes": {**bare, "hold": "venue"}})


def test_previous_workshop_attendee_can_book_again(monkeypatch):
    september = [
        {
            "id": "order_sep",
            "status": "paid",
            "amount": 79900,
            "notes": {"name": "Ada", "email": "ada@example.com", "phone": "9830715557", "hold": "online"},
        }
    ]
    fake = FakeClient(september)
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    res = client.post(
        "/api/create-order",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557"},
    )
    assert res.status_code == 200
    assert fake.store[-1]["id"] != "order_sep"
    assert fake.store[-1]["notes"]["workshop"] == WORKSHOP_KEY


def test_previous_workshop_does_not_fill_this_one(monkeypatch):
    september = [
        {
            "id": f"order_{i}",
            "status": "paid",
            "notes": {"email": f"p{i}@x.com", "hold": "online", "workshop": "ai-video-ad-from-scratch"},
        }
        for i in range(TOTAL_SEATS)
    ]
    fake = FakeClient(september)
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    monkeypatch.setattr("api.index.send_confirmation_email", lambda *a, **k: True)
    monkeypatch.setattr("api.index.send_admin_notification", lambda *a, **k: True)
    res = client.post(
        "/api/reserve",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557"},
    )
    assert res.status_code == 200


def test_reserve_tags_the_order_with_this_workshop(monkeypatch):
    fake = FakeClient()
    monkeypatch.setattr("api.index.get_client", lambda: (fake, "rzp_test_dummy"))
    monkeypatch.setattr("api.index.send_confirmation_email", lambda *a, **k: True)
    monkeypatch.setattr("api.index.send_admin_notification", lambda *a, **k: True)
    res = client.post(
        "/api/reserve",
        json={"name": "Ada Lovelace", "email": "ada@example.com", "phone": "9830715557"},
    )
    assert res.status_code == 200
    assert fake.store[0]["notes"]["workshop"] == WORKSHOP_KEY


def test_confirmation_email_escapes_html(monkeypatch):
    captured = {}

    class DummySMTP:
        def __init__(self, *a, **k):
            pass

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

        def login(self, *a):
            return None

        def sendmail(self, _frm, to, payload):
            captured["to"] = to
            captured["payload"] = payload

    monkeypatch.setenv("SMTP_EMAIL", "from@example.com")
    monkeypatch.setenv("SMTP_APP_PASSWORD", "pw")
    monkeypatch.setattr("api.index.smtplib.SMTP_SSL", DummySMTP)
    assert send_confirmation_email('<img src=x onerror=alert(1)>', "ada@example.com")
    payload = captured["payload"]
    assert "<img src=x onerror=alert(1)>" not in payload
    import base64, re
    blobs = re.findall(r"(?<=\n\n)[A-Za-z0-9+/=\n]+", payload)
    decoded = "".join(base64.b64decode(b).decode("utf-8", "ignore") for b in blobs if "html" not in b[:20].lower())
    assert "&lt;img src=x onerror=alert(1)&gt;" in decoded
    assert "ada@example.com" in captured["to"]


def test_confirmation_email_lists_the_prep(monkeypatch):
    sent = []

    def fake_send(msg, _smtp_email, _smtp_password, to_addr):
        sent.append((msg, to_addr))
        return True

    monkeypatch.setattr("api.index._smtp", lambda: ("from@example.com", "pw"))
    monkeypatch.setattr("api.index._send", fake_send)
    assert send_confirmation_email("Ada", "ada@example.com")
    msg, to_addr = sent[0]
    assert to_addr == "ada@example.com"
    body = msg.get_payload()[0].get_payload(decode=True).decode("utf-8")
    assert PREP
    for item in PREP:
        assert html.escape(item) in body
    assert "three WhatsApp messages" not in body


def _confirmation_body(monkeypatch):
    sent = []

    def fake_send(msg, _smtp_email, _smtp_password, to_addr):
        sent.append(msg)
        return True

    monkeypatch.setattr("api.index._smtp", lambda: ("from@example.com", "pw"))
    monkeypatch.setattr("api.index._send", fake_send)
    assert send_confirmation_email("Ada", "ada@example.com")
    return sent[0].get_payload()[0].get_payload(decode=True).decode("utf-8")


def test_confirmation_email_names_the_workshop_weekday(monkeypatch):
    body = _confirmation_body(monkeypatch)
    assert "Before Sunday:" in body
    assert WORKSHOP_DATE_LABEL.split(",")[0] == "Sunday"


def test_confirmation_email_omits_the_prep_block_when_there_is_no_prep(monkeypatch):
    monkeypatch.setattr("api.index.PREP", [])
    body = _confirmation_body(monkeypatch)
    assert "Before Sunday" not in body
    assert "<ul>" not in body
    assert "Join the workshop WhatsApp group" in body


def test_confirm_registration_is_idempotent(monkeypatch):
    sent = {"n": 0}

    def count(*_a, **_k):
        sent["n"] += 1
        return True

    store = [
        {
            "id": "order_1",
            "notes": {
                "name": "Ada",
                "email": "ada@example.com",
                "phone": "1",
                "confirmed": "1",
            },
        }
    ]
    fake = FakeClient(store)
    monkeypatch.setattr("api.index.send_confirmation_email", count)
    monkeypatch.setattr("api.index.send_admin_notification", count)
    result = confirm_registration(fake, store[0], "pay_1", False)
    assert result["status"] == "already_registered"
    assert sent["n"] == 0
