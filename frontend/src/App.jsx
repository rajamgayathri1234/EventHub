import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

// Components
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Chatbot from "./components/Chatbot.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

// Context
import { AuthProvider } from "./context/AuthContext";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Registration from "./pages/Registration";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import EditEvent from "./pages/EditEvent";
import MyBookings from "./pages/MyBookings";
import Participants from "./pages/Participants";
import Profile from "./pages/Profile";

// CSS
import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Navbar />

                <Routes>

                    {/* PUBLIC ROUTES */}

                    <Route path="/" element={<Home />} />

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Registration />} />

                    <Route path="/events" element={<Events />} />

                    <Route path="/events/:id" element={<EventDetails />} />

                    {/* ORGANIZER ROUTES */}

                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute allowedRole="organizer">
                                <Dashboard />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/create-event"
                        element={
                            <ProtectedRoute allowedRole="organizer">
                                <CreateEvent />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/edit-event/:id"
                        element={
                            <ProtectedRoute allowedRole="organizer">
                                <EditEvent />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/participants/:id"
                        element={
                            <ProtectedRoute allowedRole="organizer">
                                <Participants />
                            </ProtectedRoute>
                        }
                    />

                    {/* PARTICIPANT ROUTES */}

                    <Route
                        path="/my-bookings"
                        element={
                            <ProtectedRoute allowedRole="participant">
                                <MyBookings />
                            </ProtectedRoute>
                        }
                    />

                    {/* COMMON PROTECTED ROUTES */}

                    <Route
                        path="/profile"
                        element={
                            <ProtectedRoute>
                                <Profile />
                            </ProtectedRoute>
                        }
                    />

                    {/* INVALID ROUTES */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

                <Chatbot />

                <Footer />

            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;