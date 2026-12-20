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


    // EVENT CATEGORIES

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


    // GET UPCOMING EVENTS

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


    // SEARCH EVENTS

    function handleSearch(e) {

        e.preventDefault();

        navigate(
            `/events?search=${encodeURIComponent(search.trim())}`
        );
    }


    // FREE EVENTS COUNT

    const freeEvents = events.filter(
        (event) => Number(event.ticket_price ?? 0) === 0
    ).length;


    // PAID DEMO EVENTS COUNT

    const paidEvents = events.filter(
        (event) => Number(event.ticket_price ?? 0) > 0
    ).length;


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
                                Discover free and paid demo events,
                                book multiple tickets and create
                                unforgettable memories.

                            </p>


                            {/* SEARCH FORM */}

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


                        {/* HERO IMAGE */}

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

                    <h2>
                        {loading || error ? "—" : events.length}
                    </h2>

                    <p>Upcoming Events</p>

                </div>

                <div>

                    <h2>
                        {loading || error ? "—" : freeEvents}
                    </h2>

                    <p>Free Events</p>

                </div>

                <div>

                    <h2>
                        {loading || error ? "—" : paidEvents}
                    </h2>

                    <p>Paid Demo Events</p>

                </div>

                <div>

                    <h2>24/7</h2>

                    <p>AI Assistance</p>

                </div>

            </section>


            {/* DEMO BOOKING NOTICE */}

            <section className="container mt-4">

                <div className="home-demo-notice">

                    <span className="demo-notice-icon">
                        🎟️
                    </span>

                    <div>

                        <h5>Explore Free & Paid Demo Events</h5>

                        <p>

                            Book multiple tickets and download your
                            event tickets instantly. EventHub is a
                            demonstration project, so no real
                            payment is required.

                        </p>

                    </div>

                </div>

            </section>


            {/* CATEGORIES */}

            <section className="container home-section">

                <div className="section-heading">

                    <h2>Explore by Category</h2>

                    <p>
                        Find events that match your interests
                    </p>

                </div>


                <div className="category-grid">

                    {categories.map((category) => (

                        <Link
                            key={category.name}
                            to={`/events?category=${encodeURIComponent(
                                category.name
                            )}`}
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

                    <p>
                        Discover exciting events and book your tickets
                    </p>

                </div>


                {/* LOADING */}

                {loading && <p>Loading events...</p>}


                {/* ERROR */}

                {error && (

                    <div className="alert alert-danger">

                        {error}

                    </div>

                )}


                {/* NO EVENTS */}

                {!loading && !error && events.length === 0 && (

                    <p className="text-center">

                        No upcoming events available.

                    </p>

                )}


                {/* EVENT CARDS */}

                {!loading && !error && (

                    <div className="row g-4">

                        {events.slice(0, 6).map((event) => (

                            <div
                                className="col-lg-4 col-md-6"
                                key={event.id}
                            >

                                <EventCard event={event} />

                            </div>

                        ))}

                    </div>

                )}


                {/* VIEW ALL EVENTS */}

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

                        <h2>
                            🤖 Meet Your AI Event Assistant
                        </h2>

                        <p>

                            Ask about upcoming events, locations,
                            timings, available seats, ticket prices
                            and event recommendations using our
                            AI-powered chatbot.

                        </p>

                        <p>

                            Get help finding free events, paid demo
                            events and calculating your total
                            ticket booking amount.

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

                    <p>
                        Everything you need for a better event experience
                    </p>

                </div>


                <div className="row g-4">


                    {/* EASY BOOKING */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>🎫</span>

                            <h4>Easy Ticket Booking</h4>

                            <p>

                                Book tickets for your favourite
                                events in just a few clicks.

                            </p>

                        </div>

                    </div>


                    {/* SEAT AVAILABILITY */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>⚡</span>

                            <h4>Real-Time Availability</h4>

                            <p>

                                Check available seats and event
                                information before booking.

                            </p>

                        </div>

                    </div>


                    {/* AI ASSISTANCE */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>🤖</span>

                            <h4>AI Assistance</h4>

                            <p>

                                Get event recommendations and
                                answers to your ticket-related
                                questions.

                            </p>

                        </div>

                    </div>


                    {/* MULTIPLE TICKET BOOKING */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>👥</span>

                            <h4>Multiple Ticket Booking</h4>

                            <p>

                                Book multiple tickets for yourself,
                                your friends and your family
                                in a single booking.

                            </p>

                        </div>

                    </div>


                    {/* PDF TICKETS */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>📄</span>

                            <h4>Download PDF Tickets</h4>

                            <p>

                                Download your confirmed event
                                tickets with a unique ticket code
                                and complete booking details.

                            </p>

                        </div>

                    </div>


                    {/* FREE AND DEMO EVENTS */}

                    <div className="col-md-4">

                        <div className="feature-card">

                            <span>🎁</span>

                            <h4>Free & Paid Demo Events</h4>

                            <p>

                                Explore different types of events
                                and experience ticket booking
                                without making real payments.

                            </p>

                        </div>

                    </div>

                </div>

            </section>

        </div>

    );
}

export default Home;