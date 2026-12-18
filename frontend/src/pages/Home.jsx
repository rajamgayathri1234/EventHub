import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";
import EventCard from "../components/EventCard.jsx";

function Home() {

    const navigate = useNavigate();

    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    const categories = [
        { name: "Technical", icon: "💻" },
        { name: "Music", icon: "🎵" },
        { name: "Cultural", icon: "🎭" },
        { name: "Sports", icon: "🏏" },
        { name: "Art", icon: "🎨" },
        { name: "Workshop", icon: "📚" },
        { name: "Seminar", icon: "🎤" },
        { name: "Entertainment", icon: "🎉" }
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

    function handleSearch(e) {
        e.preventDefault();
        navigate(`/events?search=${encodeURIComponent(search)}`);
    }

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

    return (
        <div>

            {/* HERO SECTION */}

            <section className="home-hero">
                <div className="container">
                    <div className="row align-items-center">

                        <div className="col-lg-6">

                            <span className="hero-tag">
                                Your Gateway to Amazing Experiences
                            </span>

                            <h1>
                                Discover Events.
                                <br />
                                Make Memories.
                            </h1>

                            <p>
                                Explore exciting workshops, cultural
                                festivals, music concerts and more.
                                Find your next unforgettable experience.
                            </p>

                            <form
                                className="hero-search"
                                onSubmit={handleSearch}
                            >
                                <input
                                    type="text"
                                    placeholder="Search for events..."
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                />

                                <button type="submit">
                                    Search
                                </button>
                            </form>

                            <Link
                                to="/events"
                                className="btn btn-light mt-4"
                            >
                                Explore All Events →
                            </Link>

                        </div>

                        <div className="col-lg-6">
                            <img
                                className="hero-image"
                                src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1000"
                                alt="Event celebration"
                            />
                        </div>

                    </div>
                </div>
            </section>

            {/* STATISTICS */}

            <section className="home-stats container">

                <div>
                    <h2>{events.length}</h2>
                    <p>Upcoming Events</p>
                </div>

                <div>
                    <h2>{categories.length}</h2>
                    <p>Event Categories</p>
                </div>

                <div>
                    <h2>100%</h2>
                    <p>Free Events</p>
                </div>

                <div>
                    <h2>24/7</h2>
                    <p>AI Assistance</p>
                </div>

            </section>

            {/* CATEGORIES */}

            <section className="container home-section">

                <div className="section-heading">
                    <h2>Explore by Category</h2>
                    <p>Find events that match your interests</p>
                </div>

                <div className="category-grid">

                    {categories.map((category) => (

                        <Link
                            key={category.name}
                            to={`/events?category=${encodeURIComponent(category.name)}`}
                            className="category-card"
                        >
                            <span>{category.icon}</span>
                            <h6>{category.name}</h6>
                        </Link>

                    ))}

                </div>

            </section>

            {/* UPCOMING EVENTS */}

            <section className="container home-section">

                <div className="section-heading">
                    <h2>Upcoming Events</h2>
                    <p>Don't miss these amazing experiences</p>
                </div>

                {loading && <p>Loading events...</p>}

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                {!loading && !error && events.length === 0 && (
                    <p className="text-center">
                        No upcoming events available.
                    </p>
                )}

                <div className="row g-4">

                    {events.slice(0, 6).map((event) => (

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

                <div className="text-center mt-4">
                    <Link
                        to="/events"
                        className="btn btn-purple"
                    >
                        View All Events →
                    </Link>
                </div>

            </section>

            {/* AI ASSISTANT */}

            <section className="container home-section">

                <div className="ai-banner">

                    <div>
                        <h2>🤖 Meet Your AI Event Assistant</h2>

                        <p>
                            Ask about upcoming events, locations,
                            timings and available seats using our
                            AI-powered chatbot.
                        </p>

                        <p>
                            Click the chatbot icon at the bottom
                            right to start a conversation.
                        </p>
                    </div>

                </div>

            </section>

            {/* WHY CHOOSE EVENTHUB */}

            <section className="container home-section">

                <div className="section-heading">
                    <h2>Why Choose EventHub?</h2>
                </div>

                <div className="row g-4">

                    <div className="col-md-4">
                        <div className="feature-card">
                            <span>🎫</span>
                            <h4>Easy Booking</h4>
                            <p>
                                Register for your favourite events
                                in just a few clicks.
                            </p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="feature-card">
                            <span>⚡</span>
                            <h4>Real-Time Availability</h4>
                            <p>
                                Check available seats and event
                                information instantly.
                            </p>
                        </div>
                    </div>

                    <div className="col-md-4">
                        <div className="feature-card">
                            <span>🤖</span>
                            <h4>AI Assistance</h4>
                            <p>
                                Get answers to your event-related
                                questions with our AI chatbot.
                            </p>
                        </div>
                    </div>

                </div>

            </section>

        </div>
    );
}

export default Home;