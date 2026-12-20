import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function EventDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [error, setError] = useState("");
    const [booking, setBooking] = useState(false);

    // TICKET BOOKING STATES

    const [quantity, setQuantity] = useState(1);
    const [bookingDetails, setBookingDetails] = useState(null);
    const [bookingError, setBookingError] = useState("");

    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");


    // GET EVENT DETAILS

    async function getEvent() {
        try {
            const res = await api.get(`/events/${id}`);
            setEvent(res.data);
            setError("");
        } catch (err) {
            setError("Unable to load event details.");
        }
    }

    useEffect(() => {
        setQuantity(1);
        setBookingDetails(null);
        setBookingError("");
        getEvent();
    }, [id]);


    // TICKET PRICE CALCULATION

    const ticketPrice = Number(event?.ticket_price ?? 0);

    const availableSeats = Number(event?.available_seats ?? 0);

    const maxTickets = Math.min(availableSeats, 100);

    const totalAmount = ticketPrice * quantity;

    const isFree = ticketPrice === 0;


    // INCREASE TICKET QUANTITY

    function increaseQuantity() {

        if (quantity < maxTickets) {
            setQuantity(quantity + 1);
        }
    }


    // DECREASE TICKET QUANTITY

    function decreaseQuantity() {

        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    }


    // BOOK TICKETS

    async function bookEvent() {

        if (!token) {
            navigate("/login");
            return;
        }

        if (role !== "participant") {
            setBookingError("Only participants can book tickets.");
            return;
        }

        if (event.status !== "ACTIVE") {
            setBookingError("This event is unavailable.");
            return;
        }

        if (quantity < 1 || quantity > maxTickets) {
            setBookingError("Please select a valid ticket quantity.");
            return;
        }

        setBooking(true);
        setBookingError("");

        try {

            const res = await api.post("/bookings", {
                event_id: Number(id),
                quantity: quantity
            });

            setBookingDetails(res.data);

            getEvent();

        } catch (err) {

            const detail = err.response?.data?.detail;

            setBookingError(
                typeof detail === "string"
                    ? detail
                    : "Booking failed. Please try again."
            );

        } finally {
            setBooking(false);
        }
    }


    // ERROR MESSAGE

    if (error && !event) {
        return (
            <div className="container page-section">
                <div className="alert alert-danger">
                    {error}
                </div>
            </div>
        );
    }


    // LOADING MESSAGE

    if (!event) {
        return (
            <div className="container page-section">
                Loading event details...
            </div>
        );
    }


    return (
        <div className="container page-section">

            <button
                className="btn btn-outline-purple mb-4"
                onClick={() => navigate("/events")}
            >
                ← Back to Events
            </button>

            <div className="event-details-card">

                <div className="row g-4">

                    {/* EVENT IMAGE */}

                    <div className="col-lg-6">

                        <img
                            src={
                                event.image_url ||
                                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1000"
                            }
                            alt={event.title}
                            className="details-image"
                        />

                    </div>


                    {/* EVENT INFORMATION */}

                    <div className="col-lg-6">

                        <div className="d-flex gap-3 align-items-center">

                            <span className="category-badge">
                                {event.category}
                            </span>

                            <span
                                className={`badge ${
                                    isFree
                                        ? "bg-success"
                                        : "bg-primary"
                                }`}
                            >
                                {isFree ? "FREE" : "PAID DEMO"}
                            </span>

                        </div>

                        <h1 className="mt-3">
                            {event.title}
                        </h1>

                        <p>{event.description}</p>

                        <hr />

                        <p>📅 Date: {event.event_date}</p>

                        <p>🕒 Time: {event.event_time}</p>

                        <p>📍 Location: {event.location}</p>

                        <p>
                            👤 Organizer: {event.organizer_name}
                        </p>

                        <p>
                            💺 Total Seats: {event.total_seats}
                        </p>

                        <p>
                            💺 Available Seats: {availableSeats}
                        </p>

                        <p>Status: {event.status}</p>


                        {/* TICKET PRICE */}

                        {isFree ? (

                            <h4 className="text-success">
                                Free Event
                            </h4>

                        ) : (

                            <h4 style={{ color: "#7c3aed" }}>
                                ₹{ticketPrice.toFixed(2)} / ticket
                            </h4>

                        )}


                        {/* BOOKING ERROR */}

                        {bookingError && (

                            <div className="alert alert-danger mt-3">
                                {bookingError}
                            </div>

                        )}

                        {error && (

                            <div className="alert alert-warning mt-3">
                                Unable to refresh event details.
                            </div>

                        )}


                        {/* BOOKING SUCCESS */}

                        {bookingDetails && (

                            <div className="booking-success-box">

                                <h4 className="text-success">
                                    🎉 Booking Confirmed!
                                </h4>

                                <p>
                                    Your tickets have been booked successfully.
                                </p>

                                <p>
                                    <strong>Ticket Code: </strong>
                                    {bookingDetails.ticket_code}
                                </p>

                                <p>
                                    <strong>Number of Tickets: </strong>
                                    {bookingDetails.quantity}
                                </p>

                                <p>
                                    <strong>Total Amount: </strong>
                                    ₹{Number(
                                        bookingDetails.total_amount
                                    ).toFixed(2)}
                                </p>

                                <p>
                                    <strong>Payment Status: </strong>
                                    {bookingDetails.payment_status === "DEMO"
                                        ? "Demo Booking"
                                        : "Not Required"}
                                </p>

                                <p className="text-muted">
                                    No real payment has been collected.
                                </p>

                                <button
                                    className="btn btn-purple"
                                    onClick={() => navigate("/my-bookings")}
                                >
                                    View My Bookings
                                </button>

                            </div>

                        )}


                        {/* TICKET BOOKING SECTION */}

                        {!bookingDetails &&
                            token &&
                            role === "participant" &&
                            event.status === "ACTIVE" &&
                            availableSeats > 0 && (

                            <div className="ticket-booking-box">

                                <h4>🎟️ Book Tickets</h4>

                                <hr />

                                <div className="ticket-price-row">

                                    <span>Ticket Price</span>

                                    <strong>
                                        {isFree
                                            ? "Free"
                                            : `₹${ticketPrice.toFixed(2)}`}
                                    </strong>

                                </div>


                                {/* QUANTITY SELECTION */}

                                <div className="ticket-price-row">

                                    <span>Number of Tickets</span>

                                    <div className="quantity-control">

                                        <button
                                            type="button"
                                            className="quantity-btn"
                                            onClick={decreaseQuantity}
                                            disabled={
                                                quantity <= 1 || booking
                                            }
                                        >
                                            −
                                        </button>

                                        <span className="quantity-value">
                                            {quantity}
                                        </span>

                                        <button
                                            type="button"
                                            className="quantity-btn"
                                            onClick={increaseQuantity}
                                            disabled={
                                                quantity >= maxTickets ||
                                                booking
                                            }
                                        >
                                            +
                                        </button>

                                    </div>

                                </div>

                                <small className="text-muted">
                                    Maximum {maxTickets} tickets per booking.
                                </small>

                                <hr />


                                {/* TOTAL AMOUNT */}

                                <div className="ticket-price-row">

                                    <strong>Total Amount</strong>

                                    <h3 className="ticket-total">
                                        ₹{totalAmount.toFixed(2)}
                                    </h3>

                                </div>


                                {/* PAYMENT INFORMATION */}

                                <div
                                    className={`alert ${
                                        isFree
                                            ? "alert-success"
                                            : "alert-info"
                                    } mt-3`}
                                >

                                    {isFree
                                        ? "This is a free event. No payment required."
                                        : "This is a demo booking. No real payment will be collected."}

                                </div>


                                {/* CONFIRM BOOKING */}

                                <button
                                    type="button"
                                    className="btn btn-purple w-100"
                                    onClick={bookEvent}
                                    disabled={
                                        booking ||
                                        quantity > maxTickets ||
                                        quantity < 1
                                    }
                                >

                                    {booking
                                        ? "Booking..."
                                        : "🎟️ Confirm Booking"}

                                </button>

                            </div>

                        )}


                        {/* GUEST LOGIN */}

                        {!token &&
                            event.status === "ACTIVE" &&
                            availableSeats > 0 && (

                            <button
                                className="btn btn-purple mt-3"
                                onClick={() => navigate("/login")}
                            >
                                Login to Book Tickets
                            </button>

                        )}


                        {/* SOLD OUT */}

                        {!bookingDetails &&
                            event.status === "ACTIVE" &&
                            availableSeats <= 0 && (

                            <div className="alert alert-warning mt-3">
                                All tickets are sold out.
                            </div>

                        )}


                        {/* CANCELLED EVENT */}

                        {event.status !== "ACTIVE" && (

                            <div className="alert alert-danger mt-3">
                                This event is unavailable.
                            </div>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default EventDetails;