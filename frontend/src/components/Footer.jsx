import React from "react";
import { Link } from "react-router-dom";

function Footer() {

    return (
        <footer className="event-footer">

            <div className="container">

                <div className="row g-4">

                    {/* ABOUT EVENTHUB */}

                    <div className="col-md-5">

                        <h2>EventHub</h2>

                        <p>
                            Discover exciting events, connect with people
                            and create unforgettable memories.
                        </p>

                        <p>
                            Your one-stop platform for event discovery,
                            registration and management.
                        </p>

                    </div>

                    {/* QUICK LINKS */}

                    <div className="col-md-3">

                        <h5>Quick Links</h5>

                        <Link to="/">Home</Link>

                        <Link to="/events">Explore Events</Link>

                        <Link to="/login">Login</Link>

                        <Link to="/register">Register</Link>

                    </div>

                    {/* CONTACT DETAILS */}

                    <div className="col-md-4">

                        <h5>Contact Us</h5>

                        <p>📍 Hyderabad, Telangana, India</p>

                        <p>Discover. Connect. Celebrate.</p>

                    </div>

                </div>

                <hr />

                <p className="text-center mb-0">
                    © {new Date().getFullYear()} EventHub.
                    All Rights Reserved.
                </p>

            </div>

        </footer>
    );
}

export default Footer;