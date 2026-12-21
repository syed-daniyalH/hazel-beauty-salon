from __future__ import annotations

import json
import os
import re
import sqlite3
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager, contextmanager
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from threading import Lock
from typing import AsyncIterator, Generator

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator


BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "hazel_submissions.sqlite3"
LOCK = Lock()

# Rate limiting: each client IP may submit RATE_LIMIT_MAX forms per RATE_LIMIT_WINDOW seconds.
RATE_LIMIT_MAX = int(os.environ.get("HAZEL_RATE_LIMIT_MAX", "5"))
RATE_LIMIT_WINDOW = int(os.environ.get("HAZEL_RATE_LIMIT_WINDOW_SECONDS", "60"))
# Only trust X-Forwarded-For when the API runs behind a known reverse proxy.
TRUST_PROXY = os.environ.get("HAZEL_TRUST_PROXY", "").lower() in {"1", "true", "yes"}
_rate_lock = Lock()
_rate_hits: dict[str, deque[float]] = defaultdict(deque)

TAG_PATTERN = re.compile(r"<[^>]*>")


def configured_origins() -> list[str]:
    site_url = os.environ.get("NEXT_PUBLIC_SITE_URL", "http://localhost:3000").rstrip("/")
    return sorted(
        {
            site_url,
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        }
    )


@contextmanager
def get_connection() -> Generator[sqlite3.Connection, None, None]:
    connection = sqlite3.connect(DATABASE_PATH)
    try:
        connection.execute("PRAGMA journal_mode=WAL")
        connection.row_factory = sqlite3.Row
        yield connection
        connection.commit()
    finally:
        connection.close()


def initialize_database() -> None:
    DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL,
                created_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )


def store_submission(kind: str, payload: dict[str, object]) -> int:
    created_at = datetime.now(timezone.utc).isoformat()
    with LOCK:
        with get_connection() as connection:
            cursor = connection.execute(
                "INSERT INTO submissions (kind, created_at, payload_json) VALUES (?, ?, ?)",
                (kind, created_at, json.dumps(payload, ensure_ascii=False)),
            )
            return int(cursor.lastrowid)


def client_ip(request: Request) -> str:
    if TRUST_PROXY:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request) -> None:
    key = client_ip(request)
    now = time.monotonic()
    with _rate_lock:
        hits = _rate_hits[key]
        while hits and now - hits[0] > RATE_LIMIT_WINDOW:
            hits.popleft()
        if len(hits) >= RATE_LIMIT_MAX:
            retry_after = max(1, int(RATE_LIMIT_WINDOW - (now - hits[0])))
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please wait a minute and try again.",
                headers={"Retry-After": str(retry_after)},
            )
        hits.append(now)
        # Keep memory bounded: drop idle clients.
        if len(_rate_hits) > 10_000:
            for stale in [ip for ip, q in _rate_hits.items() if not q or now - q[-1] > RATE_LIMIT_WINDOW]:
                _rate_hits.pop(stale, None)


class HazelForm(BaseModel):
    """Shared cleanup: trim whitespace, strip HTML tags, and turn blank optional fields into None."""

    @field_validator("*", mode="before")
    @classmethod
    def clean_text(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = TAG_PATTERN.sub("", value).strip()
            return cleaned or None
        return value


def validate_future_date(value: str | None) -> str | None:
    if value is None:
        return None
    try:
        parsed = date.fromisoformat(value)
    except ValueError as error:
        raise ValueError("Date must be in YYYY-MM-DD format.") from error
    # Allow one day of slack for visitors in time zones ahead of the server.
    if parsed < date.today() - timedelta(days=1):
        raise ValueError("Date cannot be in the past.")
    return parsed.isoformat()


class ContactRequest(HazelForm):
    name: str = Field(min_length=2, max_length=120)
    email: str | None = Field(default=None, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    phone: str = Field(min_length=6, max_length=40, pattern=r"^\+?[\d\s\-()]{6,40}$")
    subject: str | None = Field(default=None, max_length=160)
    message: str = Field(min_length=5, max_length=4000)


class AppointmentRequest(HazelForm):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40, pattern=r"^\+?[\d\s\-()]{6,40}$")
    email: str | None = Field(default=None, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    serviceInterest: str = Field(min_length=2, max_length=200)
    preferredDate: str | None = Field(default=None, max_length=40)
    preferredTime: str | None = Field(default=None, max_length=40, pattern=r"^\d{2}:\d{2}$")
    notes: str | None = Field(default=None, max_length=4000)

    @field_validator("preferredDate")
    @classmethod
    def check_date(cls, value: str | None) -> str | None:
        return validate_future_date(value)


class BridalConsultationRequest(HazelForm):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40, pattern=r"^\+?[\d\s\-()]{6,40}$")
    email: str | None = Field(default=None, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    eventType: str = Field(min_length=2, max_length=80)
    eventDate: str | None = Field(default=None, max_length=40)
    venue: str | None = Field(default=None, max_length=200)
    look: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=4000)

    @field_validator("eventDate")
    @classmethod
    def check_date(cls, value: str | None) -> str | None:
        return validate_future_date(value)


class PackageEnquiryRequest(HazelForm):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=6, max_length=40, pattern=r"^\+?[\d\s\-()]{6,40}$")
    email: str | None = Field(default=None, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    package: str = Field(min_length=2, max_length=200)
    eventDate: str | None = Field(default=None, max_length=40)
    notes: str | None = Field(default=None, max_length=4000)

    @field_validator("eventDate")
    @classmethod
    def check_date(cls, value: str | None) -> str | None:
        return validate_future_date(value)


class SubmissionResponse(BaseModel):
    message: str
    submissionId: int


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    initialize_database()
    yield


app = FastAPI(title="Hazel Beauty Salon API", version="1.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=configured_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)



@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/contact", response_model=SubmissionResponse, dependencies=[Depends(rate_limit)])
def submit_contact(request: ContactRequest) -> SubmissionResponse:
    submission_id = store_submission("contact", request.model_dump())
    return SubmissionResponse(
        message="Your message has been received. Hazel will contact you shortly.",
        submissionId=submission_id,
    )


@app.post("/api/appointment-requests", response_model=SubmissionResponse, dependencies=[Depends(rate_limit)])
def submit_appointment_request(request: AppointmentRequest) -> SubmissionResponse:
    submission_id = store_submission("appointment-request", request.model_dump())
    return SubmissionResponse(
        message="Your appointment request has been received. Hazel will contact you to confirm availability.",
        submissionId=submission_id,
    )


@app.post("/api/bridal-consultations", response_model=SubmissionResponse, dependencies=[Depends(rate_limit)])
def submit_bridal_consultation(request: BridalConsultationRequest) -> SubmissionResponse:
    submission_id = store_submission("bridal-consultation", request.model_dump())
    return SubmissionResponse(
        message="Your bridal consultation request has been received. Hazel will contact you to confirm availability.",
        submissionId=submission_id,
    )


@app.post("/api/package-enquiries", response_model=SubmissionResponse, dependencies=[Depends(rate_limit)])
def submit_package_enquiry(request: PackageEnquiryRequest) -> SubmissionResponse:
    submission_id = store_submission("package-enquiry", request.model_dump())
    return SubmissionResponse(
        message="Your package enquiry has been received. Hazel will contact you to confirm availability.",
        submissionId=submission_id,
    )


