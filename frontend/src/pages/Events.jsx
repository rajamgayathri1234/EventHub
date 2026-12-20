import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import EventCard from "../components/EventCard.jsx";

function Events() {

    const [params, setParams] = useSearchParams();

    const [events, setEvents] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);


    // URL FILTER PARAMETERS

    const search = params.get("search") || "";
    const category = params.get("category") || "";
    const ticketType = params.get("ticketType") || "";


    // EVENT CATEGORIES

    const categories = [
        "Technical",
        "Cultural",
        "Workshop",
        "Sports",
        "Seminar",
        "Entertainment",
        "Art",
        "Music"
    ];


    // GET ALL UPCOMING EVENTS

    async function getEvents() {

        try {

            const res = await api.get("/events");

            setEvents(res.data);
            setError("");

        } catch (err) {

            setError("Unable to load events.");

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        getEvents();
    }, []);


    // UPDATE FILTER PARAMETERS

    function updateFilter(key, value) {

        const newParams = new URLSearchParams(params);

        if (value) {

            newParams.set(key, value);

        } else {

            newParams.delete(key);

        }

        setParams(newParams, {
            replace: true
        });
    }


    // FREE EVENTS COUNT

    const freeEvents = events.filter(
        (event) =>
            Number(event.ticket_price ?? 0) === 0
    ).length;


    // PAID DEMO EVENTS COUNT

    const paidEvents = events.filter(
        (event) =>
            Number(event.ticket_price ?? 0) > 0
    ).length;


    // FILTER EVENTS

    const filteredEvents = events.filter((event) => {

        const text = search.trim().toLowerCase();

        const ticketPrice = Number(
            event.ticket_price ?? 0
        );


        // SEARCH FILTER

        const matchesSearch =

            (event.title || "")
                .toLowerCase()
                .includes(text) ||

            (event.location || "")
                .toLowerCase()
                .includes(text) ||

            (event.description || "")
                .toLowerCase()
                .includes(text);


        // CATEGORY FILTER

        const matchesCategory =

            category === "" ||
            event.category === category;


        // TICKET TYPE FILTER

        const matchesTicketType =

            ticketType === "" ||

            (ticketType === "free" &&
                ticketPrice === 0) ||

            (ticketType === "paid" &&
                ticketPrice > 0);


        return (
            matchesSearch &&
            matchesCategory &&
            matchesTicketType
        );

    });


    return (

        <div className="container page-section">


            {/* PAGE HEADING */}

            <div className="section-heading">

                <h2>Explore Events</h2>

                <p>

                    Discover exciting events, book your tickets
                    and create unforgettable memories.

                </p>

            </div>


            {/* TICKET TYPE FILTER BUTTONS */}

            <div className="ticket-type-filters">


                {/* ALL EVENTS */}

                <button
                    type="button"
                    className={
                        ticketType === ""
                            ? "ticket-filter-btn active"
                            : "ticket-filter-btn"
                    }
                    aria-pressed={ticketType === ""}
                    onClick={() =>
                        updateFilter("ticketType", "")
                    }
                >

                    🎟️ All Events

                    <span>
                        {loading || error ? "—" : events.length}
                    </span>

                </button>


                {/* FREE EVENTS */}

                <button
                    type="button"
                    className={
                        ticketType === "free"
                            ? "ticket-filter-btn active"
                            : "ticket-filter-btn"
                    }
                    aria-pressed={ticketType === "free"}
                    onClick={() =>
                        updateFilter("ticketType", "free")
                    }
                >

                    🎁 Free Events

                    <span>
                        {loading || error ? "—" : freeEvents}
                    </span>

                </button>


                {/* PAID DEMO EVENTS */}

                <button
                    type="button"
                    className={
                        ticketType === "paid"
                            ? "ticket-filter-btn active"
                            : "ticket-filter-btn"
                    }
                    aria-pressed={ticketType === "paid"}
                    onClick={() =>
                        updateFilter("ticketType", "paid")
                    }
                >

                    💳 Paid Demo Events

                    <span>
                        {loading || error ? "—" : paidEvents}
                    </span>

                </button>

            </div>


            {/* DEMO BOOKING NOTICE */}

            <div className="event-demo-notice">

                <span>ℹ️</span>

                <p>

                    Paid events are for demonstration purposes
                    only. Book your tickets without making
                    any real payment.

                </p>

            </div>


            {/* SEARCH AND CATEGORY FILTERS */}

            <div className="event-filters">


                {/* SEARCH INPUT */}

                <input
                    type="text"
                    className="form-control"
                    placeholder="Search events or locations..."
                    aria-label="Search events or locations"
                    value={search}
                    onChange={(e) =>
                        updateFilter(
                            "search",
                            e.target.value
                        )
                    }
                />


                {/* CATEGORY SELECT */}

                <select
                    className="form-select"
                    aria-label="Event category"
                    value={category}
                    onChange={(e) =>
                        updateFilter(
                            "category",
                            e.target.value
                        )
                    }
                >

                    <option value="">
                        All Categories
                    </option>

                    {categories.map((item) => (

                        <option
                            key={item}
                            value={item}
                        >

                            {item}

                        </option>

                    ))}

                </select>


                {/* TICKET TYPE SELECT */}

                <select
                    className="form-select"
                    aria-label="Ticket type"
                    value={ticketType}
                    onChange={(e) =>
                        updateFilter(
                            "ticketType",
                            e.target.value
                        )
                    }
                >

                    <option value="">
                        All Ticket Types
                    </option>

                    <option value="free">
                        Free Events
                    </option>

                    <option value="paid">
                        Paid Demo Events
                    </option>

                </select>


                {/* CLEAR FILTERS */}

                <button
                    type="button"
                    className="btn btn-outline-purple"
                    onClick={() => setParams({})}
                >

                    Clear Filters

                </button>

            </div>


            {/* LOADING */}

            {loading && (

                <p className="text-center mt-4">

                    Loading events...

                </p>

            )}


            {/* ERROR */}

            {error && (

                <div className="alert alert-danger">

                    {error}

                </div>

            )}


            {/* FILTERED EVENT COUNT */}

            {!loading && !error && (

                <div className="event-results-heading">

                    <p>

                        Showing <strong>
                            {filteredEvents.length}
                        </strong> of {events.length} events

                    </p>

                    {ticketType === "free" && (

                        <span className="badge bg-success">

                            Free Events

                        </span>

                    )}

                    {ticketType === "paid" && (

                        <span className="badge bg-primary">

                            Paid Demo Events

                        </span>

                    )}

                </div>

            )}


            {/* EVENT CARDS */}

            {!loading && !error && (

                <div className="row g-4">

                    {filteredEvents.map((event) => (

                        <div
                            className="col-lg-4 col-md-6"
                            key={event.id}
                        >

                            <EventCard event={event} />

                        </div>

                    ))}

                </div>

            )}


            {/* NO EVENTS FOUND */}

            {!loading &&
                !error &&
                filteredEvents.length === 0 && (

                    <div className="empty-state">

                        <div className="empty-event-icon">

                            🔍

                        </div>

                        <h4>No Events Found</h4>

                        <p>

                            Try a different search, category
                            or ticket type.

                        </p>

                        <button
                            type="button"
                            className="btn btn-purple"
                            onClick={() => setParams({})}
                        >

                            View All Events

                        </button>

                    </div>

                )}

        </div>

    );
}

export default Events;