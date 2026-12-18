import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Dashboard() {

    const [events, setEvents] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const name = localStorage.getItem("name");

    async function getEvents() {
        try {
            const res = await api.get("/my-events");
            setEvents(res.data);
            setError("");
        } catch (err) {
            setError("Unable to load your events.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getEvents();
    }, []);

    async function cancelEvent(id) {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this event?"
        );

        if (!confirmCancel) return;

        try {
            await api.patch(`/events/${id}/cancel`);

            alert("Event cancelled successfully!");
            getEvents();

        } catch (err) {
            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Unable to cancel event."
            );
        }
    }

    const activeEvents = events.filter(
        (event) => event.status === "ACTIVE"
    ).length;

    const cancelledEvents = events.filter(
        (event) => event.status === "CANCELLED"
    ).length;

    const totalBookings = events.reduce(
        (total, event) =>
            total + Math.max(
                0,
                Number(event.total_seats) -
                Number(event.available_seats ?? event.total_seats)
            ),
        0
    );

    return (
        <div className="container page-section">

            <div className="dashboard-heading">

                <div>
                    <h2>Organizer Dashboard</h2>
                    <p>Welcome, {name || "Organizer"}!</p>
                </div>

                <Link
                    to="/create-event"
                    className="btn btn-purple"
                >
                    + Create Event
                </Link>

            </div>

            <div className="row g-4 mb-5">

                <div className="col-lg-3 col-md-6">
                    <div className="dashboard-stat">
                        <h2>{events.length}</h2>
                        <p>Total Events</p>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6">
                    <div className="dashboard-stat">
                        <h2>{activeEvents}</h2>
                        <p>Active Events</p>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6">
                    <div className="dashboard-stat">
                        <h2>{cancelledEvents}</h2>
                        <p>Cancelled Events</p>
                    </div>
                </div>

                <div className="col-lg-3 col-md-6">
                    <div className="dashboard-stat">
                        <h2>{totalBookings}</h2>
                        <p>Booked Seats</p>
                    </div>
                </div>

            </div>

            <h3 className="mb-4">My Events</h3>

            {loading && <p>Loading your events...</p>}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && !error && events.length === 0 && (
                <div className="empty-state">
                    <h4>No Events Created</h4>
                    <p>Create your first event today.</p>

                    <Link
                        to="/create-event"
                        className="btn btn-purple"
                    >
                        Create Event
                    </Link>
                </div>
            )}

            {events.length > 0 && (

                <div className="table-responsive dashboard-table">

                    <table className="table align-middle">

                        <thead>
                            <tr>
                                <th>Event Name</th>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Seats</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {events.map((event) => (

                                <tr key={event.id}>

                                    <td>{event.title}</td>
                                    <td>{event.category}</td>
                                    <td>{event.event_date}</td>
                                    <td>
                                        {event.available_seats}
                                        /{event.total_seats}
                                    </td>

                                    <td>
                                        <span className={
                                            event.status === "ACTIVE"
                                                ? "badge bg-success"
                                                : "badge bg-danger"
                                        }>
                                            {event.status}
                                        </span>
                                    </td>

                                    <td>

                                        <div className="d-flex flex-wrap gap-2">

                                            {event.status === "ACTIVE" && (
                                                <>
                                                    <Link
                                                        to={`/edit-event/${event.id}`}
                                                        className="btn btn-outline-primary btn-sm"
                                                    >
                                                        Edit
                                                    </Link>

                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() =>
                                                            cancelEvent(event.id)
                                                        }
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            )}

                                            <Link
                                                to={`/participants/${event.id}`}
                                                className="btn btn-outline-purple btn-sm"
                                            >
                                                Participants
                                            </Link>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
}

export default Dashboard;