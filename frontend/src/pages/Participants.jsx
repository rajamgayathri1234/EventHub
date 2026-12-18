import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function Participants() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [participants, setParticipants] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    async function getParticipants() {
        try {
            const res = await api.get(
                `/events/${id}/participants`
            );

            setParticipants(res.data);
            setError("");

        } catch (err) {
            setError("Unable to load participants.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        getParticipants();
    }, [id]);

    return (
        <div className="container page-section">

            <button
                className="btn btn-outline-purple mb-4"
                onClick={() => navigate("/dashboard")}
            >
                ← Back to Dashboard
            </button>

            <div className="dashboard-heading">

                <div>
                    <h2>Event Participants</h2>
                    <p>View registered participants</p>
                </div>

                <h5>
                    Total Participants: {participants.length}
                </h5>

            </div>

            {loading && <p>Loading participants...</p>}

            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {!loading && !error && participants.length === 0 && (
                <div className="empty-state">
                    <h4>No Participants Yet</h4>
                    <p>No users have registered for this event.</p>
                </div>
            )}

            {participants.length > 0 && (

                <div className="table-responsive dashboard-table">

                    <table className="table align-middle">

                        <thead>
                            <tr>
                                <th>S.No</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Booking Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {participants.map((person, index) => (

                                <tr key={person.booking_id ?? index}>

                                    <td>{index + 1}</td>

                                    <td>
                                        {person.name || person.participant_name}
                                    </td>

                                    <td>{person.email}</td>

                                    <td>{person.booking_date}</td>

                                    <td>
                                        <span className={
                                            person.status === "CANCELLED"
                                                ? "badge bg-danger"
                                                : "badge bg-success"
                                        }>
                                            {person.status || "CONFIRMED"}
                                        </span>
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

export default Participants;