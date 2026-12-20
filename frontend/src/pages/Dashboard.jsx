import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Dashboard() {

    const [events, setEvents] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(null);
    const [statsError, setStatsError] = useState(false);

    const name = localStorage.getItem("name");


    // GET ORGANIZER EVENTS

    async function getEvents() {

        setLoading(true);
        setStatsError(false);

        try {

            const res = await api.get("/my-events");

            const eventList = res.data;

            // GET PARTICIPANTS FOR EACH EVENT

            const updatedEvents = await Promise.all(

                eventList.map(async (event) => {

                    try {

                        const participantRes = await api.get(
                            `/events/${event.id}/participants`
                        );

                        const participants =
                            participantRes.data.filter(
                                (person) =>
                                    person.status === "CONFIRMED"
                            );

                        const demoAmount = participants
                            .filter(
                                (person) =>
                                    person.payment_status === "DEMO"
                            )
                            .reduce(
                                (total, person) =>
                                    total + Number(
                                        person.total_amount ?? 0
                                    ),
                                0
                            );

                        return {
                            ...event,
                            participant_count: participants.length,
                            demo_amount: demoAmount
                        };

                    } catch (err) {

                        setStatsError(true);

                        return {
                            ...event,
                            participant_count: null,
                            demo_amount: null
                        };

                    }

                })

            );

            setEvents(updatedEvents);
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


    // CANCEL EVENT

    async function cancelEvent(id) {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this event? " +
            "All associated ticket bookings will also be cancelled."
        );

        if (!confirmCancel) return;

        setCancelling(id);

        try {

            await api.patch(`/events/${id}/cancel`);

            alert("Event cancelled successfully!");

            await getEvents();

        } catch (err) {

            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Unable to cancel event."
            );

        } finally {

            setCancelling(null);

        }
    }


    // ACTIVE EVENTS

    const activeEvents = events.filter(
        (event) => event.status === "ACTIVE"
    ).length;


    // CANCELLED EVENTS

    const cancelledEvents = events.filter(
        (event) => event.status === "CANCELLED"
    ).length;


    // FREE EVENTS

    const freeEvents = events.filter(
        (event) =>
            event.status === "ACTIVE" &&
            Number(event.ticket_price ?? 0) === 0
    ).length;


    // PAID DEMO EVENTS

    const paidEvents = events.filter(
        (event) =>
            event.status === "ACTIVE" &&
            Number(event.ticket_price ?? 0) > 0
    ).length;


    // GET BOOKED TICKETS FOR AN EVENT

    function getBookedTickets(event) {

        return Math.max(
            0,
            Number(event.total_seats) -
            Number(
                event.available_seats ?? event.total_seats
            )
        );
    }


    // TOTAL BOOKED TICKETS

    const totalTickets = events.reduce(
        (total, event) =>
            total + getBookedTickets(event),
        0
    );


    // TOTAL AVAILABLE SEATS

    const totalAvailableSeats = events
        .filter(
            (event) => event.status === "ACTIVE"
        )
        .reduce(
            (total, event) =>
                total + Number(event.available_seats ?? 0),
            0
        );


    // TOTAL PARTICIPANT REGISTRATIONS

    const totalParticipants = events.reduce(
        (total, event) =>
            total + Number(event.participant_count ?? 0),
        0
    );


    // TOTAL DEMO BOOKING AMOUNT

    const totalDemoAmount = events.reduce(
        (total, event) =>
            total + Number(event.demo_amount ?? 0),
        0
    );


    return (

        <div className="container page-section">


            {/* DASHBOARD HEADING */}

            <div className="dashboard-heading">

                <div>

                    <h2>Organizer Dashboard</h2>

                    <p>
                        Welcome, {name || "Organizer"}!
                    </p>

                </div>

                <Link
                    to="/create-event"
                    className="btn btn-purple"
                >
                    + Create Event
                </Link>

            </div>


            {/* DASHBOARD STATISTICS */}

            <div className="row g-4 mb-5">


                {/* TOTAL EVENTS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            📅
                        </span>

                        <h2>{events.length}</h2>

                        <p>Total Events</p>

                    </div>

                </div>


                {/* ACTIVE EVENTS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            ✅
                        </span>

                        <h2>{activeEvents}</h2>

                        <p>Active Events</p>

                    </div>

                </div>


                {/* CANCELLED EVENTS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            ❌
                        </span>

                        <h2>{cancelledEvents}</h2>

                        <p>Cancelled Events</p>

                    </div>

                </div>


                {/* FREE EVENTS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            🎁
                        </span>

                        <h2>{freeEvents}</h2>

                        <p>Active Free Events</p>

                    </div>

                </div>


                {/* PAID DEMO EVENTS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            💳
                        </span>

                        <h2>{paidEvents}</h2>

                        <p>Active Paid Demo Events</p>

                    </div>

                </div>


                {/* TOTAL BOOKED TICKETS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            🎟️
                        </span>

                        <h2>{totalTickets}</h2>

                        <p>Total Booked Tickets</p>

                    </div>

                </div>


                {/* AVAILABLE SEATS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            💺
                        </span>

                        <h2>{totalAvailableSeats}</h2>

                        <p>Available Seats (Active Events)</p>

                    </div>

                </div>


                {/* TOTAL PARTICIPANT REGISTRATIONS */}

                <div className="col-lg-3 col-md-6">

                    <div className="dashboard-stat">

                        <span className="dashboard-stat-icon">
                            👥
                        </span>

                        <h2>
                            {statsError ? "—" : totalParticipants}
                        </h2>

                        <p>Participant Registrations</p>

                    </div>

                </div>


                {/* TOTAL DEMO BOOKING AMOUNT */}

                <div className="col-12">

                    <div className="dashboard-amount-card">

                        <div>

                            <p>Total Demo Booking Amount</p>

                            <h2>
                                {statsError
                                    ? "Unavailable"
                                    : `₹${totalDemoAmount.toFixed(2)}`}
                            </h2>

                            <small>
                                No real payment has been collected.
                            </small>

                        </div>

                        <span className="dashboard-amount-icon">
                            💰
                        </span>

                    </div>

                </div>

            </div>


            {/* STATISTICS ERROR */}

            {statsError && (

                <div className="alert alert-warning">

                    Some participant statistics could not be loaded.
                    Refresh the page to try again.

                </div>

            )}


            {/* MY EVENTS HEADING */}

            <h3 className="mb-4">My Events</h3>


            {/* LOADING */}

            {loading && <p>Loading your events...</p>}


            {/* ERROR */}

            {error && (

                <div className="alert alert-danger">

                    {error}

                </div>

            )}


            {/* EMPTY EVENTS */}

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


            {/* EVENTS TABLE */}

            {!loading && !error && events.length > 0 && (

                <div className="table-responsive dashboard-table">

                    <table className="table align-middle organizer-table">

                        <thead>

                            <tr>

                                <th>Event Name</th>

                                <th>Category</th>

                                <th>Date</th>

                                <th>Ticket Price</th>

                                <th>Booked Tickets</th>

                                <th>Available Seats</th>

                                <th>Participants</th>

                                <th>Demo Amount</th>

                                <th>Status</th>

                                <th>Actions</th>

                            </tr>

                        </thead>


                        <tbody>

                            {events.map((event) => (

                                <tr key={event.id}>


                                    {/* EVENT NAME */}

                                    <td>

                                        <strong>
                                            {event.title}
                                        </strong>

                                    </td>


                                    {/* CATEGORY */}

                                    <td>{event.category}</td>


                                    {/* DATE */}

                                    <td>{event.event_date}</td>


                                    {/* TICKET PRICE */}

                                    <td>

                                        {Number(
                                            event.ticket_price ?? 0
                                        ) === 0 ? (

                                            <span className="badge bg-success">
                                                FREE
                                            </span>

                                        ) : (

                                            <div>

                                                <strong className="dashboard-ticket-price">

                                                    ₹{Number(
                                                        event.ticket_price
                                                    ).toFixed(2)}

                                                </strong>

                                                <br />

                                                <span className="badge bg-primary">
                                                    PAID DEMO
                                                </span>

                                            </div>

                                        )}

                                    </td>


                                    {/* BOOKED TICKETS */}

                                    <td>

                                        <span className="participant-ticket-count">

                                            {getBookedTickets(event)}

                                        </span>

                                    </td>


                                    {/* AVAILABLE SEATS */}

                                    <td>

                                        {event.status === "ACTIVE" ? (

                                            <span>

                                                {event.available_seats}
                                                /{event.total_seats}

                                            </span>

                                        ) : (

                                            <span className="text-muted">
                                                Unavailable
                                            </span>

                                        )}

                                    </td>


                                    {/* PARTICIPANTS */}

                                    <td>

                                        {event.participant_count ?? "—"}

                                    </td>


                                    {/* DEMO AMOUNT */}

                                    <td>

                                        <strong className="dashboard-ticket-price">

                                            {event.demo_amount == null
                                                ? "—"
                                                : `₹${Number(
                                                    event.demo_amount
                                                ).toFixed(2)}`}

                                        </strong>

                                    </td>


                                    {/* EVENT STATUS */}

                                    <td>

                                        <span className={
                                            event.status === "ACTIVE"
                                                ? "badge bg-success"
                                                : "badge bg-danger"
                                        }>

                                            {event.status}

                                        </span>

                                    </td>


                                    {/* ACTION BUTTONS */}

                                    <td>

                                        <div className="d-flex flex-wrap gap-2">


                                            {/* EDIT AND CANCEL */}

                                            {event.status === "ACTIVE" && (

                                                <>

                                                    <Link
                                                        to={`/edit-event/${event.id}`}
                                                        className="btn btn-outline-primary btn-sm"
                                                    >
                                                        Edit
                                                    </Link>


                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-danger btn-sm"
                                                        disabled={cancelling !== null}
                                                        onClick={() =>
                                                            cancelEvent(event.id)
                                                        }
                                                    >

                                                        {cancelling === event.id
                                                            ? "Cancelling..."
                                                            : "Cancel"}

                                                    </button>

                                                </>

                                            )}


                                            {/* PARTICIPANTS BUTTON */}

                                            <Link
                                                to={`/participants/${event.id}`}
                                                className="btn btn-outline-purple btn-sm"
                                            >

                                                Participants

                                            </Link>


                                            {/* VIEW EVENT BUTTON */}

                                            <Link
                                                to={`/events/${event.id}`}
                                                className="btn btn-outline-secondary btn-sm"
                                            >

                                                View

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