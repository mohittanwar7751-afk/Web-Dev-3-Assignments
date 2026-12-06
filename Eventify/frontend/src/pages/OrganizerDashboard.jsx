
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Ticket,
  IndianRupee,
  Users,
  Pencil,
  Trash2
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function OrganizerDashboard() {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.get("/events/organizer/my-events");
      setEvents(response.data.events || []);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your events."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (eventId, eventTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${eventTitle}"?`
    );

    if (!confirmed) return;

    try {
      await api.delete(`/events/${eventId}`);
      alert("Event deleted successfully!");
      fetchEvents();
    } catch (err) {
      alert(
        err.response?.data?.message || "Unable to delete event."
      );
    }
  };

  if (!user || (user.role !== "organizer" && user.role !== "admin")) {
    return <h2>Access denied. Organizer account required.</h2>;
  }

  const totalTickets = events.reduce(
    (sum, event) => sum + (event.ticketsSold || 0), 0
  );

  const totalRevenue = events.reduce(
    (sum, event) => sum + (event.revenue || 0), 0
  );

  const totalBookings = events.reduce(
    (sum, event) => sum + (event.totalBookings || 0), 0
  );

  return (
    <div className="organizer-dashboard">
      <div className="organizer-header">
        <div>
          <h1>Organizer Dashboard</h1>
          <p>Welcome, {user.name}</p>
        </div>

        <div className="organizer-actions">
          <Link to="/organizer/create-event" className="organizer-btn">
            + Create Event
          </Link>

          <Link to="/events" className="organizer-btn">
            Browse Events
          </Link>
        </div>
      </div>

      <div className="organizer-stats">
        <div className="organizer-stat">
          <CalendarDays />
          <h3>{events.length}</h3>
          <p>Total Events</p>
        </div>

        <div className="organizer-stat">
          <Ticket />
          <h3>{totalTickets}</h3>
          <p>Tickets Sold</p>
        </div>

        <div className="organizer-stat">
          <IndianRupee />
          <h3>₹{totalRevenue}</h3>
          <p>Total Revenue</p>
        </div>

        <div className="organizer-stat">
          <Users />
          <h3>{totalBookings}</h3>
          <p>Total Bookings</p>
        </div>
      </div>

      <h2>My Events</h2>

      {loading && <p>Loading events...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && !error && events.length === 0 && (
        <p>You haven't created any events yet.</p>
      )}

      <div className="organizer-events">
        {events.map((event) => (
          <div className="organizer-event-card" key={event._id}>
            <h3>{event.title}</h3>
            <p>{event.category}</p>
            <p>Tickets sold: {event.ticketsSold || 0}</p>
            <p>Revenue: ₹{event.revenue || 0}</p>
            <p>Bookings: {event.totalBookings || 0}</p>

            <div className="organizer-event-actions">
              <Link to={`/events/${event._id}`}>
                View Event
              </Link>

              <Link to={`/organizer/events/${event._id}/attendees`}>
                View Attendees
              </Link>

              <Link to={`/organizer/edit-event/${event._id}`}>
                <Pencil size={14} /> Edit
              </Link>

              <button
                className="organizer-delete-btn"
                onClick={() => handleDelete(event._id, event.title)}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrganizerDashboard;
