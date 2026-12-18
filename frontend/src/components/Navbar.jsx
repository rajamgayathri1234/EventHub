import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {

    const navigate = useNavigate();
    const { user, logout } = useAuth();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <nav className="event-navbar">

            <div className="container navbar-content">

                <Link to="/" className="brand">
                    EventHub
                </Link>

                <div className="nav-links">

                    <Link to="/">Home</Link>

                    <Link to="/events">Explore Events</Link>

                    {user?.role === "organizer" && (
                        <>
                            <Link to="/dashboard">
                                Dashboard
                            </Link>

                            <Link to="/create-event">
                                Create Event
                            </Link>
                        </>
                    )}

                    {user?.role === "participant" && (
                        <Link to="/my-bookings">
                            My Bookings
                        </Link>
                    )}

                    {user ? (
                        <>
                            <Link to="/profile">
                                👤 {user.name}
                            </Link>

                            <button
                                className="btn btn-purple"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="btn btn-purple"
                            >
                                Register
                            </Link>
                        </>
                    )}

                </div>

            </div>

        </nav>
    );
}

export default Navbar;