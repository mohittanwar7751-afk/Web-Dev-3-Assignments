
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays, MapPin, Ticket, XCircle } from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings/my-bookings");
      setBookings(response.data.bookings || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (user.role !== "attendee") {
      setError("This dashboard is for attendees.");
      setLoading(false);
      return;
    }

    fetchBookings();
  }, [user, navigate]);

  const cancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmCancel) return;

    try {
      await api.post(`/bookings/${bookingId}/cancel`);

      alert("Booking cancelled successfully.");

      fetchBookings();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to cancel booking."
      );
    }
  };

  if (loading) {
    return <p className="empty-message">Loading bookings...</p>;
  }

  if (error) {
    return <p className="empty-message">{error}</p>;
  }

  const confirmed = bookings.filter(
    (b) => b.status === "confirmed"
  ).length;

  const pending = bookings.filter(
    (b) => b.status === "pending"
  ).length;

  return (
    <main className="dashboard-page">

      <div className="dashboard-heading">
        <div>
          <span className="section-tag">MY ACCOUNT</span>
          <h1>My Dashboard</h1>
          <p>Manage your event bookings and tickets.</p>
        </div>

        <Link to="/events" className="btn-primary">
          Explore Events
        </Link>
      </div>

      {/* Statistics */}
      <div className="dashboard-stats">

        <div className="stat-card">
          <Ticket />
          <h2>{bookings.length}</h2>
          <p>Total Bookings</p>
        </div>

        <div className="stat-card">
          <CalendarDays />
          <h2>{confirmed}</h2>
          <p>Confirmed Bookings</p>
        </div>

        <div className="stat-card">
          <XCircle />
          <h2>{pending}</h2>
          <p>Pending Payments</p>
        </div>

      </div>

      {/* Booking History */}
      <section className="booking-history">

        <h2>My Bookings</h2>

        {bookings.length === 0 ? (

          <div className="no-bookings">
            <Ticket size={45} />
            <h3>No Bookings Yet</h3>
            <p>Explore events and book your first ticket.</p>

            <Link to="/events" className="btn-primary">
              Explore Events
            </Link>
          </div>

        ) : (

          <div className="booking-list">

            {bookings.map((booking) => (

              <div className="booking-card" key={booking._id}>

                <div className="booking-card-info">

                  <h3>
                    {booking.event?.title || "Event Unavailable"}
                  </h3>

                  <p>
                    <CalendarDays size={15} />
                    {booking.event?.date
                      ? new Date(
                          booking.event.date
                        ).toLocaleString("en-IN")
                      : "Date unavailable"}
                  </p>

                  <p>
                    <MapPin size={15} />
                    {booking.event?.venue || "Venue unavailable"}
                  </p>

                  <p>
                    <Ticket size={15} />
                    {booking.quantity} Tickets
                  </p>

                  <strong className="booking-amount">
                    ₹{booking.totalAmount}
                  </strong>

                  <div className={`booking-status ${booking.status}`}>
                    {booking.status.toUpperCase()}
                  </div>

                </div>

                <div className="booking-card-actions">

                  {booking.status === "confirmed" &&
                    booking.qrCode && (

                    <div className="dashboard-qr">
                      <img
                        src={booking.qrCode}
                        alt="Booking QR Code"
                      />
                      <span>Your Ticket</span>
                    </div>

                  )}

                  {booking.status === "pending" && (

                    <div className="pending-actions">

                      <Link
                        to={`/booking/${booking.bookingId}`}
                        className="btn-primary"
                      >
                        Complete Payment
                      </Link>

                      <button
                        className="btn-outline"
                        onClick={() =>
                          cancelBooking(booking.bookingId)
                        }
                      >
                        Cancel Booking
                      </button>

                    </div>

                  )}

                </div>

              </div>

            ))}

          </div>

        )}

      </section>

    </main>
  );
}
