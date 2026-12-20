import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

function Participants() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [participants, setParticipants] = useState([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);


    // GET PARTICIPANTS

    async function getParticipants() {

        setLoading(true);

        try {

            const res = await api.get(
                `/events/${id}/participants`
            );

            setParticipants(res.data);
            setError("");

        } catch (err) {

            setParticipants([]);
            setError("Unable to load participants.");

        } finally {

            setLoading(false);

        }
    }

    useEffect(() => {
        getParticipants();
    }, [id]);


    // CONFIRMED PARTICIPANTS

    const confirmedParticipants = participants.filter(
        (person) => person.status === "CONFIRMED"
    );


    // TOTAL PARTICIPANTS

    const totalParticipants = confirmedParticipants.length;


    // TOTAL BOOKED TICKETS

    const totalTickets = confirmedParticipants.reduce(
        (total, person) =>
            total + Number(person.quantity ?? 1),
        0
    );


    // TOTAL DEMO BOOKING AMOUNT

    const totalAmount = confirmedParticipants
        .filter(
            (person) => person.payment_status === "DEMO"
        )
        .reduce(
            (total, person) =>
                total + Number(person.total_amount ?? 0),
            0
        );


    // PAYMENT STATUS

    function getPaymentStatus(status) {

        switch (status) {

            case "DEMO":
                return "Demo Booking";

            case "NOT_REQUIRED":
                return "Not Required";

            case "PAID":
                return "Paid";

            case "PENDING":
                return "Pending";

            case "FAILED":
                return "Failed";

            default:
                return "Unavailable";
        }
    }


    return (

        <div className="container page-section">


            {/* BACK BUTTON */}

            <button
                type="button"
                className="btn btn-outline-purple mb-4"
                onClick={() => navigate("/dashboard")}
            >
                ← Back to Dashboard
            </button>


            {/* PAGE HEADING */}

            <div className="dashboard-heading">

                <div>

                    <h2>Event Participants</h2>

                    <p>
                        View registered participants and ticket details
                    </p>

                </div>

            </div>


            {/* PARTICIPANT STATISTICS */}

            <div className="row g-4 mb-5">


                {/* TOTAL PARTICIPANTS */}

                <div className="col-md-4">

                    <div className="dashboard-stat">

                        <h2>{totalParticipants}</h2>

                        <p>Total Participants</p>

                    </div>

                </div>


                {/* TOTAL TICKETS */}

                <div className="col-md-4">

                    <div className="dashboard-stat">

                        <h2>{totalTickets}</h2>

                        <p>Total Booked Tickets</p>

                    </div>

                </div>


                {/* TOTAL DEMO AMOUNT */}

                <div className="col-md-4">

                    <div className="dashboard-stat">

                        <h2>₹{totalAmount.toFixed(2)}</h2>

                        <p>Total Demo Booking Amount</p>

                    </div>

                </div>

            </div>


            {/* DEMO PAYMENT NOTICE */}

            <div className="alert alert-info mb-4">

                <strong>Note: </strong>

                All paid ticket amounts are for demonstration
                purposes only. No real payment has been collected.

            </div>


            {/* LOADING */}

            {loading && <p>Loading participants...</p>}


            {/* ERROR MESSAGE */}

            {error && (

                <div className="alert alert-danger">

                    {error}

                </div>

            )}


            {/* NO PARTICIPANTS */}

            {!loading && !error && participants.length === 0 && (

                <div className="empty-state">

                    <h4>No Participants Yet</h4>

                    <p>
                        No users have registered for this event.
                    </p>

                </div>

            )}


            {/* PARTICIPANTS TABLE */}

            {!loading && !error && participants.length > 0 && (

                <div className="table-responsive dashboard-table">

                    <table className="table align-middle participants-table">


                        {/* TABLE HEADINGS */}

                        <thead>

                            <tr>

                                <th>S.No</th>

                                <th>Name</th>

                                <th>Email</th>

                                <th>Booking Date</th>

                                <th>Tickets</th>

                                <th>Total Amount</th>

                                <th>Payment Status</th>

                                <th>Ticket Code</th>

                                <th>Booking Status</th>

                            </tr>

                        </thead>


                        {/* TABLE DATA */}

                        <tbody>

                            {participants.map((person, index) => (

                                <tr
                                    key={
                                        person.booking_id ??
                                        person.ticket_code ??
                                        person.email ??
                                        index
                                    }
                                >


                                    {/* SERIAL NUMBER */}

                                    <td>{index + 1}</td>


                                    {/* PARTICIPANT NAME */}

                                    <td>

                                        <strong>

                                            {person.name ||
                                                person.participant_name}

                                        </strong>

                                    </td>


                                    {/* EMAIL */}

                                    <td>{person.email}</td>


                                    {/* BOOKING DATE */}

                                    <td>

                                        {person.booking_date
                                            ? new Date(
                                                person.booking_date
                                            ).toLocaleDateString("en-IN")
                                            : "Not available"}

                                    </td>


                                    {/* TICKET QUANTITY */}

                                    <td>

                                        <span className="participant-ticket-count">

                                            {person.quantity ?? 1}

                                        </span>

                                    </td>


                                    {/* TOTAL AMOUNT */}

                                    <td>

                                        <strong className="participant-amount">

                                            ₹{Number(
                                                person.total_amount ?? 0
                                            ).toFixed(2)}

                                        </strong>

                                    </td>


                                    {/* PAYMENT STATUS */}

                                    <td>

                                        <span className={
                                            person.payment_status === "DEMO"
                                                ? "badge bg-primary"
                                                : person.payment_status === "NOT_REQUIRED"
                                                    ? "badge bg-success"
                                                    : "badge bg-secondary"
                                        }>

                                            {getPaymentStatus(
                                                person.payment_status
                                            )}

                                        </span>

                                    </td>


                                    {/* UNIQUE TICKET CODE */}

                                    <td>

                                        <span className="participant-ticket-code">

                                            {person.ticket_code ||
                                                "Not available"}

                                        </span>

                                    </td>


                                    {/* BOOKING STATUS */}

                                    <td>

                                        <span className={
                                            person.status === "CONFIRMED"
                                                ? "badge bg-success"
                                                : person.status === "CANCELLED"
                                                    ? "badge bg-danger"
                                                    : "badge bg-secondary"
                                        }>

                                            {person.status || "Unknown"}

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