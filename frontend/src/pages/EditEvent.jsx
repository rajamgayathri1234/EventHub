import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

function EditEvent() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState(null);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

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

    async function getEvent() {

        try {

            const res = await api.get(`/events/${id}`);
            const event = res.data;

            setForm({
                title: event.title,
                description: event.description,
                category: event.category,
                event_date: event.event_date,
                event_time: String(event.event_time).slice(0, 5),
                location: event.location,
                total_seats: event.total_seats,
                image_url: event.image_url || ""
            });

        } catch (err) {
            setError("Unable to load event information.");
        }
    }

    useEffect(() => {
        getEvent();
    }, [id]);

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function updateEvent(e) {

        e.preventDefault();
        setError("");
        setSaving(true);

        try {

            await api.put(`/events/${id}`, {
                ...form,
                total_seats: Number(form.total_seats),
                image_url: form.image_url || null
            });

            alert("Event updated successfully!");
            navigate("/dashboard");

        } catch (err) {

            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to update event."
            );

        } finally {
            setSaving(false);
        }
    }

    if (!form) {
        return (
            <div className="container page-section">
                {error || "Loading event information..."}
            </div>
        );
    }

    return (
        <div className="container page-section">

            <div className="event-form-card">

                <h2>Edit Event</h2>
                <p>Update your event information.</p>

                {error && (
                    <div className="alert alert-danger">
                        {error}
                    </div>
                )}

                <form onSubmit={updateEvent}>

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
                            {[...new Set([
                                ...categories,
                                form.category
                            ])].map((item) => (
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

                    <div className="mb-3">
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

                    <div className="mb-3">
                        <label>Image URL</label>
                        <input
                            type="url"
                            name="image_url"
                            className="form-control"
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
                            disabled={saving}
                        >
                            {saving
                                ? "Updating..."
                                : "Update Event"}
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

export default EditEvent;