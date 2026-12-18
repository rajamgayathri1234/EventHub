import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function MyBookings() {

    const [bookings, setBookings] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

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

    async function cancelBooking(id) {

        if (!window.confirm("Do you want to cancel this booking?")) {
            return;
        }

        try {
            await api.patch(`/bookings/${id}/cancel`);

            alert("Booking cancelled successfully!");
            getBookings();

        } catch (err) {
            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Unable to cancel booking."
            );
        }
    }

    const confirmed = bookings.filter(
        (booking) => booking.status === "CONFIRMED"
    ).length;

    const cancelled = bookings.filter(
        (booking) => booking.status === "CANCELLED"
    ).length;

    return (
        <div className="container page-section">

            <div className="section-heading">
                <h2>My Bookings</h2>
                <p>View and manage your event registrations</p>
            </div>

            <div className="row g-4 mb-5">

                <div className="col-md-4">
                    <div className="dashboard-stat">
                        <h2>{bookings.length}</h2>
                        <p>Total Bookings</p>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat">
                        <h2>{confirmed}</h2>
                        <p>Confirmed Bookings</p>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat">
                        <h2>{cancelled}</h2>
                        <p>Cancelled Bookings</p>
                    </div>
                </div>

            </div>

            {loading && <p>Loading bookings...</p>}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && !error && bookings.length === 0 && (
                <div className="empty-state">
                    <h4>No Bookings Yet</h4>
                    <p>Explore events and book your favourite ones.</p>

                    <Link to="/events" className="btn btn-purple">
                        Explore Events
                    </Link>
                </div>
            )}

            <div className="row g-4">

                {bookings.map((booking) => (

                    <div
                        className="col-lg-4 col-md-6"
                        key={booking.booking_id ?? booking.id}
                    >

                        <div className="booking-card">

                            <span className={
                                booking.status === "CONFIRMED"
                                    ? "badge bg-success"
                                    : "badge bg-danger"
                            }>
                                {booking.status}
                            </span>

                            <h4 className="mt-3">
                                {booking.title || booking.event_title}
                            </h4>

                            <p>
                                Booking ID: {booking.booking_id ?? booking.id}
                            </p>

                            <p>📅 {booking.event_date}</p>

                            <p>🕒 {booking.event_time}</p>

                            <p>📍 {booking.location}</p>

                            <p>
                                Booked On: {booking.booking_date}
                            </p>

                            <div className="d-flex gap-2 flex-wrap">

                                {booking.event_id && (
                                    <Link
                                        to={`/events/${booking.event_id}`}
                                        className="btn btn-outline-purple"
                                    >
                                        View Event
                                    </Link>
                                )}

                                {booking.status === "CONFIRMED" && (

                                    <button
                                        className="btn btn-outline-danger"
                                        onClick={() =>
                                            cancelBooking(
                                                booking.booking_id ?? booking.id
                                            )
                                        }
                                    >
                                        Cancel Booking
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