import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api";
import EventCard from "../components/EventCard";

function Events() {

    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();

    const [events, setEvents] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const search = params.get("search") || "";
    const category = params.get("category") || "";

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

    async function bookEvent(id) {

        if (!localStorage.getItem("token")) {
            navigate("/login");
            return;
        }

        try {
            await api.post("/bookings", {
                event_id: id
            });

            alert("Event booked successfully!");
            getEvents();

        } catch (err) {
            const detail = err.response?.data?.detail;

            alert(
                typeof detail === "string"
                    ? detail
                    : "Booking failed."
            );
        }
    }

    const filteredEvents = events.filter((event) => {

        const text = search.toLowerCase();

        const matchesSearch =
            event.title.toLowerCase().includes(text) ||
            event.location.toLowerCase().includes(text) ||
            event.description.toLowerCase().includes(text);

        const matchesCategory =
            category === "" || event.category === category;

        return matchesSearch && matchesCategory;
    });

    return (
        <div className="container page-section">

            <div className="section-heading">
                <h2>Explore Events</h2>
                <p>Discover your next amazing experience</p>
            </div>

            <div className="event-filters">

                <input
                    type="text"
                    className="form-control"
                    placeholder="Search events or locations..."
                    value={search}
                    onChange={(e) =>
                        setParams({
                            search: e.target.value,
                            category
                        })
                    }
                />

                <select
                    className="form-select"
                    value={category}
                    onChange={(e) =>
                        setParams({
                            search,
                            category: e.target.value
                        })
                    }
                >
                    <option value="">All Categories</option>

                    {categories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}

                </select>

                <button
                    className="btn btn-outline-purple"
                    onClick={() => setParams({})}
                >
                    Clear Filters
                </button>

            </div>

            {loading && <p>Loading events...</p>}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && !error && (
                <p className="text-muted">
                    {filteredEvents.length} events found
                </p>
            )}

            <div className="row g-4">

                {filteredEvents.map((event) => (

                    <div
                        className="col-lg-4 col-md-6"
                        key={event.id}
                    >
                        <EventCard
                            event={event}
                            onBook={bookEvent}
                        />
                    </div>

                ))}

            </div>

            {!loading && !error &&
                filteredEvents.length === 0 && (
                    <div className="empty-state">
                        <h4>No Events Found</h4>
                        <p>Try a different search or category.</p>
                    </div>
                )
            }

        </div>
    );
}

export default Events;