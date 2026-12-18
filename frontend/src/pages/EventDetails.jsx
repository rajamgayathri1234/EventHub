import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function EventDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [error, setError] = useState("");
    const [booking, setBooking] = useState(false);

    const role = localStorage.getItem("role");
    const token = localStorage.getItem("token");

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
        getEvent();
    }, [id]);

    async function bookEvent() {

        if (!token) {
            navigate("/login");
            return;
        }

        setBooking(true);

        try {
            await api.post("/bookings", {
                event_id: Number(id)
            });

            alert("Event booked successfully!");
            getEvent();

        } catch (err) {
            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Booking failed."
            );
        } finally {
            setBooking(false);
        }
    }

    if (error) {
        return (
            <div className="container page-section">
                <div className="alert alert-danger">
                    {error}
                </div>
            </div>
        );
    }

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

                    <div className="col-lg-6">

                        <span className="category-badge">
                            {event.category}
                        </span>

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
                            Total Seats: {event.total_seats}
                        </p>

                        <p>
                            Available Seats: {event.available_seats}
                        </p>

                        <p>Status: {event.status}</p>

                        <h4 className="text-success">
                            Free Event
                        </h4>

                        {(!token || role === "participant") && (

                            <button
                                className="btn btn-purple mt-3"
                                onClick={bookEvent}
                                disabled={
                                    booking ||
                                    event.available_seats <= 0 ||
                                    event.status !== "ACTIVE"
                                }
                            >
                                {booking
                                    ? "Booking..."
                                    : event.status !== "ACTIVE"
                                    ? "Event Unavailable"
                                    : event.available_seats <= 0
                                    ? "Sold Out"
                                    : "Book Now"}
                            </button>

                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default EventDetails;