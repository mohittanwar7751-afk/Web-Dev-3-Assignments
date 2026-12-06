
import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Ticket,
  ArrowLeft,
  Minus,
  Plus
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function EventDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Booking states
  const [quantity, setQuantity] = useState(1);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingCreated, setBookingCreated] = useState(null);

  // Fetch event details
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        setEvent(response.data.event || response.data);
      } catch (err) {
        setError("Event not found or unable to load.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Handle booking
  const handleBooking = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "attendee") {
      setBookingError("Only attendees can book tickets.");
      return;
    }

    try {
      setBookingLoading(true);
      setBookingError("");

      const response = await api.post("/bookings/create", {
        eventId: event._id,
        quantity: quantity
      });

      const booking = response.data.booking;

      // Save booking information
      sessionStorage.setItem(
        "pendingBooking",
        JSON.stringify({
          bookingId: booking.bookingId,
          totalAmount: booking.totalAmount,
          quantity: booking.quantity,
          eventTitle: event.title
        })
      );

      // Update available tickets
      const updatedEvent = await api.get(`/events/${id}`);

      setEvent(updatedEvent.data.event || updatedEvent.data);

      // Display booking confirmation
      setBookingCreated(booking);
      setShowBooking(false);
      setQuantity(1);

    } catch (err) {
      setBookingError(
        err.response?.data?.message ||
        "Unable to create booking. Please try again."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <p className="empty-message">
        Loading event...
      </p>
    );
  }

  // Error state
  if (error) {
    return (
      <p className="empty-message">
        {error}
      </p>
    );
  }

  if (!event) {
    return (
      <p className="empty-message">
        Event not found.
      </p>
    );
  }

  return (
    <main className="details-page">

      <Link to="/events" className="back-link">
        <ArrowLeft size={17} />
        Back to Events
      </Link>

      <div className="details-card">

        {/* Event Image */}
        <div className="details-image">
          {event.image ? (
            <img
              src={event.image}
              alt={event.title}
            />
          ) : (
            <Ticket size={70} />
          )}
        </div>

        {/* Event Information */}
        <div className="details-content">

          <span className="section-tag">
            {event.category}
          </span>

          <h1>{event.title}</h1>

          <p className="details-description">
            {event.description}
          </p>

          {/* Event Details */}
          <div className="details-info">

            <div>
              <CalendarDays />
              <span>
                {new Date(event.date).toLocaleString("en-IN")}
              </span>
            </div>

            <div>
              <MapPin />
              <span>{event.venue}</span>
            </div>

            <div>
              <Ticket />
              <span>
                {event.availableTickets} tickets available
              </span>
            </div>

          </div>

          {/* Ticket Price */}
          <div className="details-price">

            <div>
              <span>Ticket Price</span>
              <h2>₹{event.price}</h2>
            </div>

            <button
              className="btn-primary"
              disabled={
                event.availableTickets <= 0 ||
                bookingCreated !== null
              }
              onClick={() => {
                if (!user) {
                  navigate("/login");
                  return;
                }

                if (user.role !== "attendee") {
                  setBookingError(
                    "Only attendees can book tickets."
                  );
                  return;
                }

                setBookingError("");
                setShowBooking(!showBooking);
              }}
            >
              {event.availableTickets > 0
                ? "Book Tickets"
                : "Sold Out"}
            </button>

          </div>

          {/* Booking Error */}
          {bookingError && (
            <p className="booking-error">
              {bookingError}
            </p>
          )}

          {/* Ticket Selection */}
          {showBooking && !bookingCreated && (

            <div className="booking-panel">

              <h3>Select Tickets</h3>

              <div className="quantity-selector">

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.max(1, q - 1)
                    )
                  }
                  disabled={quantity <= 1}
                >
                  <Minus size={18} />
                </button>

                <strong>{quantity}</strong>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(
                        event.availableTickets,
                        q + 1
                      )
                    )
                  }
                  disabled={
                    quantity >= event.availableTickets
                  }
                >
                  <Plus size={18} />
                </button>

              </div>

              {/* Total Amount */}
              <div className="booking-total">

                <span>Total Amount</span>

                <h2>
                  ₹{event.price * quantity}
                </h2>

              </div>

              {/* Confirm Booking */}
              <button
                type="button"
                className="btn-primary booking-confirm"
                onClick={handleBooking}
                disabled={bookingLoading}
              >
                {bookingLoading
                  ? "Creating Booking..."
                  : "Continue to Payment"}
              </button>

            </div>

          )}

          {/* Booking Success */}
          {bookingCreated && (

            <div className="booking-success">

              <h3>
                Booking Created Successfully!
              </h3>

              <p>
                Booking ID:
              </p>

              <strong>
                {bookingCreated.bookingId}
              </strong>

              <p>
                Tickets: {bookingCreated.quantity}
              </p>

              <p>
                Total Amount: ₹{bookingCreated.totalAmount}
              </p>

              <p>
                Status: Pending Payment
              </p>

              <p>
                Your tickets are reserved.
                Complete payment to confirm your booking.
              </p>

              <button
                className="btn-primary booking-confirm"
                onClick={() =>
                  navigate(`/booking/${bookingCreated.bookingId}`)
                }
              >
                Proceed to Payment
              </button>

            </div>

          )}

        </div>

      </div>

    </main>
  );
}
