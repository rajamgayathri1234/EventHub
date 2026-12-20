import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function CreateEvent() {

    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        event_date: "",
        event_time: "",
        location: "",
        total_seats: "",
        image_url: "",
        ticket_price: "0"
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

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

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function createEvent(e) {

        e.preventDefault();
        setError("");
        setLoading(true);

        try {

            await api.post("/events", {
                ...form,
                total_seats: Number(form.total_seats),
                ticket_price: Number(form.ticket_price),
                image_url: form.image_url || null
            });

            alert("Event created successfully!");
            navigate("/dashboard");

        } catch (err) {

            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to create event. Check your details."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container page-section">

            <div className="event-form-card">

                <h2>Create New Event</h2>
                <p>Enter your event information below.</p>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={createEvent}>

                    <div className="mb-3">
                        <label>Event Title</label>
                        <input
                            type="text"
                            name="title"
                            className="form-control"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label>Description</label>
                        <textarea
                            name="description"
                            className="form-control"
                            rows="4"
                            value={form.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label>Category</label>

                        <select
                            name="category"
                            className="form-select"
                            value={form.category}
                            onChange={handleChange}
                            required
                        >
                            <option value="">
                                Select Category
                            </option>

                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}

                        </select>
                    </div>

                    <div className="row">

                        <div className="col-md-6 mb-3">
                            <label>Event Date</label>
                            <input
                                type="date"
                                name="event_date"
                                className="form-control"
                                value={form.event_date}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="col-md-6 mb-3">
                            <label>Event Time</label>
                            <input
                                type="time"
                                name="event_time"
                                className="form-control"
                                value={form.event_time}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <div className="mb-3">
                        <label>Location</label>
                        <input
                            type="text"
                            name="location"
                            className="form-control"
                            value={form.location}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="row">

                        <div className="col-md-6 mb-3">
                            <label>Total Seats</label>
                            <input
                                type="number"
                                name="total_seats"
                                className="form-control"
                                min="1"
                                value={form.total_seats}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* TICKET PRICE */}
                        <div className="col-md-6 mb-3">
                            <label>Ticket Price (₹)</label>

                            <input
                                type="number"
                                name="ticket_price"
                                className="form-control"
                                min="0"
                                max="99999999.99"
                                step="0.01"
                                value={form.ticket_price}
                                onChange={handleChange}
                                required
                            />

                            <small className="text-muted">
                                Enter 0 for a free event.
                            </small>
                        </div>

                    </div>

                    {/* EVENT TYPE */}
                    <div className="mb-3">

                        {Number(form.ticket_price) === 0 ? (

                            <div className="alert alert-success">
                                Free Event — No payment required.
                            </div>

                        ) : (

                            <div className="alert alert-info">
                                <strong>Paid Demo Event</strong>

                                <p className="mb-1">
                                    Ticket Price: ₹{Number(
                                        form.ticket_price
                                    ).toFixed(2)}
                                </p>

                                <small>
                                    This is a demo project.
                                    No real payment will be collected.
                                </small>
                            </div>

                        )}

                    </div>

                    <div className="mb-3">
                        <label>Image URL (Optional)</label>
                        <input
                            type="url"
                            name="image_url"
                            className="form-control"
                            placeholder="https://example.com/image.jpg"
                            value={form.image_url}
                            onChange={handleChange}
                        />
                    </div>

                    {form.image_url && (
                        <img
                            src={form.image_url}
                            alt="Event preview"
                            className="form-image-preview mb-3"
                        />
                    )}

                    <div className="d-flex gap-3">

                        <button
                            type="submit"
                            className="btn btn-purple"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating..."
                                : "Create Event"}
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() => navigate("/dashboard")}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default CreateEvent;