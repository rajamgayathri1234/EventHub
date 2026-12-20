import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";


// DEFAULT CATEGORY IMAGES

const eventImages = {

    Technical: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",

    Cultural: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800",

    Workshop: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800",

    Sports: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800",

    Seminar: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",

    Entertainment: "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=800",

    Art: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800",

    Music: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800"

};


function EventCard({ event }) {

    const { user } = useAuth();


    // TICKET PRICE

    const ticketPrice = Number(event.ticket_price ?? 0);

    const isFree = ticketPrice === 0;

    const isSoldOut = Number(event.available_seats) <= 0;

    const isCancelled = event.status === "CANCELLED";


    // DEFAULT IMAGE BASED ON CATEGORY

    const fallback =
        eventImages[event.category] ||
        eventImages.Workshop;


    // GIVE FIRST PRIORITY TO DATABASE IMAGE

    const image =
        event.image_url?.trim() ||
        fallback;


    // HANDLE IMAGE LOADING ERROR

    function handleImageError(e) {

        console.log("Image failed to load:", e.currentTarget.src);

        if (e.currentTarget.src !== fallback) {

            e.currentTarget.src = fallback;

        }
    }


    return (

        <div className="event-card">

            {/* EVENT IMAGE */}

            <img
                key={image}
                src={image}
                alt={event.title}
                className="event-image"
                onError={handleImageError}
            />


            <div className="event-card-body">

                {/* EVENT CATEGORY AND TICKET TYPE */}

                <div className="d-flex justify-content-between align-items-center mb-3">

                    <span className="category-badge">
                        {event.category}
                    </span>

                    <span
                        className={`badge ${
                            isFree
                                ? "bg-success"
                                : "bg-primary"
                        }`}
                    >
                        {isFree ? "FREE" : "PAID DEMO"}
                    </span>

                </div>


                {/* EVENT TITLE */}

                <h4>{event.title}</h4>


                {/* EVENT DESCRIPTION */}

                <p>{event.description}</p>


                {/* EVENT DATE */}

                <p>
                    📅 Date: {event.event_date}
                </p>


                {/* EVENT TIME */}

                <p>
                    🕒 Time: {event.event_time}
                </p>


                {/* EVENT LOCATION */}

                <p>
                    📍 Location: {event.location}
                </p>


                {/* AVAILABLE SEATS */}

                <p>
                    💺 Available Seats: {event.available_seats}
                    /{event.total_seats}
                </p>


                {/* EVENT PRICE */}

                <div className="mb-3">

                    {isFree ? (

                        <h5 className="text-success">
                            Free Event
                        </h5>

                    ) : (

                        <h5 style={{ color: "#7c3aed" }}>

                            ₹{ticketPrice.toFixed(2)}

                            <small className="text-muted">
                                {" "}/ ticket
                            </small>

                        </h5>

                    )}

                    <small className="text-muted">

                        {isFree
                            ? "No payment required."
                            : "Demo booking — No real payment required."}

                    </small>

                </div>


                {/* EVENT STATUS */}

                {isCancelled && (

                    <div className="alert alert-danger py-2">
                        Event Cancelled
                    </div>

                )}

                {!isCancelled && isSoldOut && (

                    <div className="alert alert-warning py-2">
                        All tickets are sold out.
                    </div>

                )}


                {/* ACTION BUTTONS */}

                <div className="event-buttons">

                    {/* DETAILS BUTTON */}

                    <Link
                        to={`/events/${event.id}`}
                        className="btn btn-outline-purple"
                    >
                        Details
                    </Link>


                    {/* BOOKING BUTTON */}

                    {user?.role === "participant" && (

                        isCancelled || isSoldOut ? (

                            <button
                                type="button"
                                className="btn btn-secondary"
                                disabled
                            >

                                {isCancelled
                                    ? "Cancelled"
                                    : "Sold Out"}

                            </button>

                        ) : (

                            <Link
                                to={`/events/${event.id}`}
                                className="btn btn-purple"
                            >
                                🎟️ Book Tickets
                            </Link>

                        )

                    )}


                    {/* GUEST BOOKING BUTTON */}

                    {!user && !isCancelled && !isSoldOut && (

                        <Link
                            to="/login"
                            className="btn btn-purple"
                        >
                            Login to Book
                        </Link>

                    )}

                </div>

            </div>

        </div>

    );
}

export default EventCard;