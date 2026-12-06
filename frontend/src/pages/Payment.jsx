
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle, CreditCard, Ticket, ArrowLeft } from "lucide-react";
import api from "../services/api";

export default function Payment() {
  const { bookingId } = useParams();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  // Load booking details
  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const savedBooking = sessionStorage.getItem("pendingBooking");

        let details = savedBooking
          ? JSON.parse(savedBooking)
          : null;

        const response = await api.get("/bookings/my-bookings");

        const existingBooking = response.data.bookings.find(
          (item) => item.bookingId === bookingId
        );

        if (!existingBooking) {
          setError("Booking not found.");
          return;
        }

        details = {
          ...details,
          bookingId: existingBooking.bookingId,
          totalAmount: existingBooking.totalAmount,
          quantity: existingBooking.quantity,
          eventTitle:
            existingBooking.event?.title || details?.eventTitle,
          status: existingBooking.status,
          qrCode: existingBooking.qrCode
        };

        setBooking(details);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load booking details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [bookingId]);

  // Confirm demo payment
  const handlePayment = async () => {
    try {
      setProcessing(true);
      setError("");

      const response = await api.post(
        `/bookings/${bookingId}/confirm-demo`
      );

      const confirmedBooking = response.data.booking;

      setBooking((previous) => ({
        ...previous,
        bookingId: confirmedBooking.bookingId,
        totalAmount: confirmedBooking.totalAmount,
        quantity: confirmedBooking.quantity,
        eventTitle:
          confirmedBooking.event?.title ||
          previous.eventTitle,
        status: confirmedBooking.status,
        qrCode: confirmedBooking.qrCode
      }));

      sessionStorage.removeItem("pendingBooking");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Payment confirmation failed."
      );
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <p className="empty-message">Loading payment details...</p>;
  }

  if (error && !booking) {
    return <p className="empty-message">{error}</p>;
  }

  if (!booking) return null;

  // Payment successful
  if (booking.status === "confirmed") {
    return (
      <main className="payment-page">
        <div className="payment-card success-card">

          <CheckCircle size={55} className="success-icon" />

          <h1>Payment Successful!</h1>

          <p>Your Eventify booking is confirmed.</p>

          <div className="payment-summary">
            <p>Event: {booking.eventTitle}</p>
            <p>Booking ID: {booking.bookingId}</p>
            <p>Tickets: {booking.quantity}</p>
            <h2>₹{booking.totalAmount}</h2>
            <span className="confirmed-status">
              CONFIRMED
            </span>
          </div>

          {booking.qrCode && (
            <div className="qr-section">
              <h3>Your Event Ticket</h3>

              <img
                src={booking.qrCode}
                alt="Event ticket QR code"
                className="ticket-qr"
              />

              <p>Show this QR code at the event entrance.</p>
            </div>
          )}

          <Link to="/dashboard" className="btn-primary">
            Go to Dashboard
          </Link>

        </div>
      </main>
    );
  }

  // Pending payment
  return (
    <main className="payment-page">

      <div className="payment-card">

        <Link
          to="/events"
          className="back-link"
        >
          <ArrowLeft size={17} />
          Back to Events
        </Link>

        <div className="payment-heading">
          <CreditCard size={40} />
          <h1>Complete Your Payment</h1>
          <p>Review your booking before confirmation.</p>
        </div>

        <div className="payment-summary">

          <h3>Booking Summary</h3>

          <div className="payment-row">
            <span>Event</span>
            <strong>{booking.eventTitle || "Event"}</strong>
          </div>

          <div className="payment-row">
            <span>Booking ID</span>
            <strong className="booking-id">
              {booking.bookingId}
            </strong>
          </div>

          <div className="payment-row">
            <span>Tickets</span>
            <strong>{booking.quantity}</strong>
          </div>

          <div className="payment-row total-row">
            <span>Total Amount</span>
            <h2>₹{booking.totalAmount}</h2>
          </div>

          <div className="pending-status">
            PENDING PAYMENT
          </div>

        </div>

        {error && (
          <p className="booking-error">{error}</p>
        )}

        <div className="demo-payment-note">
          <Ticket size={20} />
          <div>
            <strong>Demo Payment Mode</strong>
            <p>
              This is a simulated payment for project demonstration.
              No real money will be deducted.
            </p>
          </div>
        </div>

        <button
          className="btn-primary payment-button"
          onClick={handlePayment}
          disabled={processing}
        >
          {processing
            ? "Confirming Payment..."
            : `Confirm Demo Payment – ₹${booking.totalAmount}`}
        </button>

      </div>

    </main>
  );
}
