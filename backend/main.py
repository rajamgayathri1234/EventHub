from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Literal
from datetime import date, time, timedelta
from mysql.connector import IntegrityError
from database import database
from security import *
from chatbot import chat_with_ai
import os
from decimal import Decimal
from uuid import uuid4
from dotenv import load_dotenv


# =========================
# FASTAPI APPLICATION
# =========================

load_dotenv()

app = FastAPI(title="EventHub")

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://frontend-lake-psi-19.vercel.app"
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =========================
# PYDANTIC MODELS
# =========================

class Login(BaseModel):
    email: EmailStr
    password: str


class User(Login):
    name: str = Field(min_length=2, max_length=100)
    role: Literal["participant", "organizer"]

    @field_validator("password")
    @classmethod
    def valid(cls, v):
        if len(v) < 6 or len(v.encode()) > 72:
            raise ValueError(
                "Password must be at least 6 characters "
                "and at most 72 bytes"
            )
        return v


class Event(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str
    category: str = Field(max_length=100)
    event_date: date
    event_time: time
    location: str = Field(max_length=255)
    total_seats: int = Field(gt=0)
    image_url: str | None = Field(
        default="",
        max_length=1000
    )
    ticket_price: Decimal = Field(
        default=Decimal("0.00"),
        ge=0,
        max_digits=10,
        decimal_places=2
    )


class Booking(BaseModel):
    event_id: int = Field(gt=0)
    quantity: int = Field(default=1, gt=0, le=100)


class Profile(BaseModel):
    name: str = Field(min_length=2, max_length=100)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)


# =========================
# COMMON SQL QUERY
# =========================

Q = """
SELECT
    e.*,
    u.name AS organizer_name,
    e.total_seats - (
        SELECT COALESCE(SUM(b.quantity), 0)
        FROM bookings b
        WHERE b.event_id = e.id
        AND b.status = 'CONFIRMED'
    ) AS available_seats
FROM events e
JOIN users u ON u.id = e.organizer_id
"""


# =========================
# HELPER FUNCTIONS
# =========================

def rows(c):
    result = c.fetchall()

    for r in result:
        if isinstance(r.get("event_time"), timedelta):
            r["event_time"] = str(r["event_time"]).zfill(8)

    return result


def lock(c, id, owner=None):

    c.execute(
        "SELECT * FROM events WHERE id=%s FOR UPDATE",
        (id,)
    )

    e = c.fetchone()

    if not e or (
        owner is not None and e["organizer_id"] != owner
    ):
        raise HTTPException(404, "Event not found")

    return e


def future(c, d, t):

    c.execute(
        "SELECT TIMESTAMP(%s,%s)>NOW() AS valid",
        (d, str(t))
    )

    if not c.fetchone()["valid"]:
        raise HTTPException(
            400,
            "Choose a future date and time"
        )


def count(c, id):

    c.execute("""
        SELECT COALESCE(SUM(quantity), 0) AS n
        FROM bookings
        WHERE event_id=%s
        AND status='CONFIRMED'
    """, (id,))

    return c.fetchone()["n"]


def values(e):

    return (
        e.title,
        e.description,
        e.category,
        e.event_date,
        str(e.event_time),
        e.location,
        e.total_seats,
        e.image_url,
        e.ticket_price
    )


# =========================
# HOME
# =========================

@app.get("/")
def home():

    return {
        "message": "Welcome to EventHub"
    }


# =========================
# USER REGISTRATION
# =========================

@app.post("/auth/register", status_code=201)
def register(u: User):

    try:

        with database() as c:

            c.execute("""
                INSERT INTO users
                (name, email, hashed_password, role)
                VALUES (%s, %s, %s, %s)
            """, (
                u.name,
                u.email,
                hash_password(u.password),
                u.role
            ))

    except IntegrityError:

        raise HTTPException(
            409,
            "Email already registered"
        )

    return {
        "message": "Registration successful"
    }


# =========================
# USER LOGIN
# =========================

@app.post("/auth/login")
def login(u: Login):

    with database() as c:

        c.execute("""
            SELECT * FROM users
            WHERE email=%s
            AND is_active=TRUE
        """, (u.email,))

        r = c.fetchone()

    if not r or not verify_password(
        u.password,
        r["hashed_password"]
    ):
        raise HTTPException(
            401,
            "Invalid credentials"
        )

    return {
        "access_token": create_access_token(r),
        "role": r["role"],
        "name": r["name"]
    }


# =========================
# GET ALL UPCOMING EVENTS
# =========================

@app.get("/events")
def events():

    with database() as c:

        c.execute(
            Q + """
            WHERE e.status='ACTIVE'
            AND TIMESTAMP(e.event_date,e.event_time)>NOW()
            ORDER BY e.event_date,e.event_time
            """
        )

        return rows(c)


# =========================
# GET EVENT DETAILS
# =========================

@app.get("/events/{id}")
def details(id: int):

    with database() as c:

        c.execute(
            Q + " WHERE e.id=%s",
            (id,)
        )

        r = rows(c)

        if not r:

            raise HTTPException(
                404,
                "Event not found"
            )

        return r[0]


# =========================
# ORGANIZER EVENTS
# =========================

@app.get("/my-events")
def mine(u=Depends(require_role("organizer"))):

    with database() as c:

        c.execute(
            Q + " WHERE e.organizer_id=%s",
            (u["id"],)
        )

        return rows(c)


# =========================
# CREATE EVENT
# =========================

@app.post("/events")
def create(
    e: Event,
    u=Depends(require_role("organizer"))
):

    with database() as c:

        future(c, e.event_date, e.event_time)

        c.execute("""
            INSERT INTO events
            (
                organizer_id,
                title,
                description,
                category,
                event_date,
                event_time,
                location,
                total_seats,
                image_url,
                ticket_price
            )
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        """, (u["id"], *values(e)))

    return {
        "message": "Event created"
    }


# =========================
# UPDATE EVENT
# =========================

@app.put("/events/{id}")
def update(
    id: int,
    e: Event,
    u=Depends(require_role("organizer"))
):

    with database() as c:

        old = lock(c, id, u["id"])

        if "ticket_price" not in e.model_fields_set:
            e.ticket_price = old["ticket_price"]

        future(c, e.event_date, e.event_time)

        if (
            old["status"] != "ACTIVE"
            or e.total_seats < count(c, id)
        ):

            raise HTTPException(
                400,
                "Cancelled event or insufficient capacity"
            )

        c.execute("""
            UPDATE events
            SET title=%s,
                description=%s,
                category=%s,
                event_date=%s,
                event_time=%s,
                location=%s,
                total_seats=%s,
                image_url=%s,
                ticket_price=%s
            WHERE id=%s
        """, (*values(e), id))

    return {
        "message": "Event updated"
    }


# =========================
# CANCEL EVENT
# =========================

@app.patch("/events/{id}/cancel")
def cancel(
    id: int,
    u=Depends(require_role("organizer"))
):

    with database() as c:

        lock(c, id, u["id"])

        c.execute("""
            UPDATE events
            SET status='CANCELLED'
            WHERE id=%s
        """, (id,))

        c.execute("""
            UPDATE bookings
            SET status='CANCELLED'
            WHERE event_id=%s
        """, (id,))

    return {
        "message": "Event cancelled"
    }


# =========================
# BOOK EVENT TICKETS
# FREE AND PAID DEMO
# =========================

@app.post("/bookings")
def book(
    b: Booking,
    u=Depends(require_role("participant"))
):

    with database() as c:

        # Lock event to prevent overbooking

        e = lock(c, b.event_id)

        # Check event date and time

        future(
            c,
            e["event_date"],
            e["event_time"]
        )

        # Check event status

        if e["status"] != "ACTIVE":

            raise HTTPException(
                400,
                "Event cancelled"
            )

        # Check duplicate booking

        c.execute("""
            SELECT * FROM bookings
            WHERE user_id=%s
            AND event_id=%s
        """, (u["id"], b.event_id))

        old = c.fetchone()

        if old and old["status"] == "CONFIRMED":

            raise HTTPException(
                409,
                "Already booked"
            )

        # Check available seats

        booked_seats = count(c, b.event_id)

        available_seats = (
            e["total_seats"] - booked_seats
        )

        if b.quantity > available_seats:

            raise HTTPException(
                400,
                "Not enough seats available"
            )

        # Calculate total ticket amount

        total_amount = (
            e["ticket_price"] * b.quantity
        )

        # Demo booking - no real payment

        if total_amount > 0:
            payment_status = "DEMO"
        else:
            payment_status = "NOT_REQUIRED"

        # Generate unique ticket code

        ticket_code = "EH-" + uuid4().hex.upper()

        # Save booking details

        c.execute("""
            INSERT INTO bookings
            (
                user_id,
                event_id,
                quantity,
                total_amount,
                payment_status,
                ticket_code,
                status
            )
            VALUES (%s,%s,%s,%s,%s,%s,'CONFIRMED')

            ON DUPLICATE KEY UPDATE
                quantity=%s,
                total_amount=%s,
                payment_status=%s,
                ticket_code=%s,
                status='CONFIRMED',
                booking_date=CURRENT_TIMESTAMP

        """, (
            u["id"],
            b.event_id,
            b.quantity,
            total_amount,
            payment_status,
            ticket_code,
            b.quantity,
            total_amount,
            payment_status,
            ticket_code
        ))

    return {
        "message": "Booking confirmed",
        "quantity": b.quantity,
        "total_amount": total_amount,
        "payment_status": payment_status,
        "ticket_code": ticket_code
    }


# =========================
# VIEW MY BOOKINGS
# =========================

@app.get("/my-bookings")
def bookings(
    u=Depends(require_role("participant"))
):

    with database() as c:

        c.execute("""
            SELECT
                b.id AS booking_id,
                b.status,
                b.quantity,
                b.total_amount,
                b.payment_status,
                b.ticket_code,
                e.title,
                e.event_date,
                e.event_time,
                e.location
            FROM bookings b
            JOIN events e ON e.id=b.event_id
            WHERE b.user_id=%s
        """, (u["id"],))

        return rows(c)


# =========================
# CANCEL BOOKING
# =========================

@app.patch("/bookings/{id}/cancel")
def cancel_booking(
    id: int,
    u=Depends(require_role("participant"))
):

    with database() as c:

        c.execute("""
            SELECT event_id
            FROM bookings
            WHERE id=%s
            AND user_id=%s
        """, (id, u["id"]))

        b = c.fetchone()

        if not b:

            raise HTTPException(
                404,
                "Booking not found"
            )

        lock(c, b["event_id"])

        c.execute("""
            UPDATE bookings
            SET status='CANCELLED'
            WHERE id=%s
        """, (id,))

    return {
        "message": "Booking cancelled"
    }


# =========================
# VIEW EVENT PARTICIPANTS
# =========================

@app.get("/events/{id}/participants")
def participants(
    id: int,
    u=Depends(require_role("organizer"))
):

    with database() as c:

        lock(c, id, u["id"])

        c.execute("""
            SELECT
                u.name,
                u.email,
                b.booking_date,
                b.quantity,
                b.total_amount,
                b.payment_status,
                b.ticket_code,
                b.status
            FROM bookings b
            JOIN users u ON u.id=b.user_id
            WHERE b.event_id=%s
            AND b.status='CONFIRMED'
        """, (id,))

        return c.fetchall()


# =========================
# VIEW PROFILE
# =========================

@app.get("/profile")
def profile(u=Depends(get_current_user)):

    return {
        "id": u["id"],
        "name": u["name"],
        "email": u["email"],
        "role": u["role"]
    }


# =========================
# UPDATE PROFILE
# =========================

@app.put("/profile")
def update_profile(
    p: Profile,
    u=Depends(get_current_user)
):

    with database() as c:

        c.execute("""
            UPDATE users
            SET name=%s
            WHERE id=%s
        """, (p.name, u["id"]))

    return {
        "message": "Profile updated"
    }


# =========================
# AI CHATBOT
# =========================

@app.post("/chatbot")
def chatbot(request: ChatRequest):

    try:

        reply = chat_with_ai(request.message)

        return {
            "message": request.message,
            "reply": reply
        }

    except Exception as e:

        print("Chatbot error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Unable to generate chatbot response"
        )