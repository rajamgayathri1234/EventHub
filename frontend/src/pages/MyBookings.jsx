import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { downloadTicket } from "../utils/downloadTicket";

function MyBookings() {

    const [bookings, setBookings] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(null);


    // GET MY BOOKINGS

    async function getBookings() {
        try {

            const res = await api.get("/my-bookings");

            setBookings(res.data);
            setError("");

        } catch (err) {

            setError("Unable to load your bookings.");

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        getBookings();
    }, []);


    // CANCEL BOOKING

    async function cancelBooking(id) {

        if (!window.confirm(
            "Do you want to cancel this booking and release all its tickets?"
        )) {
            return;
        }

        setCancelling(id);

        try {

            await api.patch(`/bookings/${id}/cancel`);

            alert("Booking cancelled successfully!");

            await getBookings();

        } catch (err) {

            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Unable to cancel booking."
            );

        } finally {

            setCancelling(null);

        }
    }


    // BOOKING STATISTICS

    const confirmed = bookings.filter(
        (booking) => booking.status === "CONFIRMED"
    ).length;

    const cancelled = bookings.filter(
        (booking) => booking.status === "CANCELLED"
    ).length;


    // TOTAL CONFIRMED TICKETS

    const totalTickets = bookings
        .filter(
            (booking) => booking.status === "CONFIRMED"
        )
        .reduce(
            (total, booking) =>
                total + Number(booking.quantity ?? 1),
            0
        );


    // PAYMENT STATUS

    function getPaymentStatus(status) {

        switch (status) {

            case "DEMO":
                return "Demo Booking";

            case "NOT_REQUIRED":
                return "Not Required";

            case "PAID":
                return "Paid";

            case "PENDING":
                return "Pending";

            case "FAILED":
                return "Failed";

            default:
                return "Unavailable";
        }
    }


    return (

        <div className="container page-section">

            <div className="section-heading">

                <h2>My Bookings</h2>

                <p>
                    View and manage your event tickets
                </p>

            </div>


            {/* BOOKING STATISTICS */}

            <div className="row g-4 mb-5">

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <h2>{bookings.length}</h2>

                        <p>Total Bookings</p>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <h2>{confirmed}</h2>

                        <p>Confirmed Bookings</p>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <h2>{cancelled}</h2>

                        <p>Cancelled Bookings</p>

                    </div>

                </div>


                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <h2>{totalTickets}</h2>

                        <p>Confirmed Tickets</p>

                    </div>

                </div>

            </div>


            {/* LOADING */}

            {loading && <p>Loading bookings...</p>}


            {/* ERROR */}

            {error && (

                <div className="alert alert-danger">

                    {error}

                </div>

            )}


            {/* EMPTY BOOKINGS */}

            {!loading && !error && bookings.length === 0 && (

                <div className="empty-state">

                    <h4>No Bookings Yet</h4>

                    <p>
                        Explore events and book your favourite ones.
                    </p>

                    <Link
                        to="/events"
                        className="btn btn-purple"
                    >
                        Explore Events
                    </Link>

                </div>

            )}


            {/* BOOKING CARDS */}

            <div className="row g-4">

                {bookings.map((booking) => (

                    <div
                        className="col-lg-4 col-md-6"
                        key={booking.booking_id ?? booking.id}
                    >

                        <div className="booking-card">


                            {/* BOOKING STATUS */}

                            <div className="d-flex justify-content-between align-items-center">

                                <span className={
                                    booking.status === "CONFIRMED"
                                        ? "badge bg-success"
                                        : "badge bg-danger"
                                }>

                                    {booking.status}

                                </span>


                                <span className={
                                    Number(booking.total_amount ?? 0) === 0
                                        ? "badge bg-success"
                                        : "badge bg-primary"
                                }>

                                    {Number(booking.total_amount ?? 0) === 0
                                        ? "FREE"
                                        : "PAID DEMO"}

                                </span>

                            </div>


                            {/* EVENT INFORMATION */}

                            <h4 className="mt-3">

                                {booking.title || booking.event_title}

                            </h4>


                            <p>

                                Booking ID: {
                                    booking.booking_id ?? booking.id
                                }

                            </p>


                            <p>
                                📅 {booking.event_date}
                            </p>


                            <p>
                                🕒 {booking.event_time}
                            </p>


                            <p>
                                📍 {booking.location}
                            </p>


                            {booking.booking_date && (

                                <p>

                                    Booked On: {booking.booking_date}

                                </p>

                            )}


                            <hr />


                            {/* TICKET INFORMATION */}

                            <div className="booking-ticket-info">


                                {/* NUMBER OF TICKETS */}

                                <div className="booking-info-row">

                                    <span>
                                        🎟️ Number of Tickets
                                    </span>

                                    <strong>

                                        {booking.quantity ?? 1}

                                    </strong>

                                </div>


                                {/* TOTAL AMOUNT */}

                                <div className="booking-info-row">

                                    <span>Total Amount</span>

                                    <strong className="booking-amount">

                                        ₹{Number(
                                            booking.total_amount ?? 0
                                        ).toFixed(2)}

                                    </strong>

                                </div>


                                {/* PAYMENT STATUS */}

                                <div className="booking-info-row">

                                    <span>Payment Status</span>

                                    <strong>

                                        {getPaymentStatus(
                                            booking.payment_status
                                        )}

                                    </strong>

                                </div>

                            </div>


                            {/* UNIQUE TICKET CODE */}

                            <div className="ticket-code-box">

                                <small>Unique Ticket Code</small>

                                <p className="ticket-code">

                                    {booking.ticket_code ||
                                        "Not available for older bookings"}

                                </p>

                            </div>


                            {/* DEMO PAYMENT MESSAGE */}

                            {booking.payment_status === "DEMO" && (

                                <div className="alert alert-info py-2">

                                    <small>

                                        Demo booking only.
                                        No real payment has been collected.

                                    </small>

                                </div>

                            )}


                            {/* FREE EVENT MESSAGE */}

                            {booking.payment_status === "NOT_REQUIRED" && (

                                <div className="alert alert-success py-2">

                                    <small>

                                        Free event. No payment required.

                                    </small>

                                </div>

                            )}


                            {/* CANCELLED MESSAGE */}

                            {booking.status === "CANCELLED" && (

                                <div className="alert alert-danger py-2">

                                    <small>

                                        This booking has been cancelled.
                                        Tickets are no longer valid.

                                    </small>

                                </div>

                            )}


                            {/* ACTION BUTTONS */}

                            <div className="d-flex gap-2 flex-wrap">


                                {/* VIEW EVENT BUTTON */}

                                {booking.event_id && (

                                    <Link
                                        to={`/events/${booking.event_id}`}
                                        className="btn btn-outline-purple"
                                    >

                                        View Event

                                    </Link>

                                )}


                                {/* DOWNLOAD TICKET BUTTON */}

                                {booking.status === "CONFIRMED" &&
                                    booking.ticket_code && (

                                    <button
                                        type="button"
                                        className="btn btn-purple"
                                        disabled={cancelling !== null}
                                        onClick={() => {

                                            try {

                                                downloadTicket(booking);

                                            } catch (err) {

                                                console.error(err);

                                                alert(
                                                    "Unable to download ticket."
                                                );

                                            }

                                        }}
                                    >

                                        ⬇ Download Ticket

                                    </button>

                                )}


                                {/* CANCEL BOOKING BUTTON */}

                                {booking.status === "CONFIRMED" && (

                                    <button
                                        type="button"
                                        className="btn btn-outline-danger"
                                        disabled={cancelling !== null}
                                        onClick={() =>
                                            cancelBooking(
                                                booking.booking_id ?? booking.id
                                            )
                                        }
                                    >

                                        {cancelling ===
                                            (booking.booking_id ?? booking.id)
                                            ? "Cancelling..."
                                            : "Cancel Booking"}

                                    </button>

                                )}

                            </div>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );
}

export default MyBookings;