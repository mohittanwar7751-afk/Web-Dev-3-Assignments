
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Users, Ticket, IndianRupee } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Attendees() {
  const { id } = useParams();
  const { user } = useAuth();

  const [attendees, setAttendees] = useState([]);
  const [eventName, setEventName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAttendees = async () => {
      try {
        const response = await api.get(`/events/${id}/attendees`);

        setAttendees(response.data.attendees || []);
        setEventName(response.data.event || "Event Attendees");
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load attendees."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAttendees();
  }, [id]);

  if (!user || (user.role !== "organizer" && user.role !== "admin")) {
    return <h2>Access denied. Organizer account required.</h2>;
  }

  const totalTickets = attendees
    .filter((a) => a.status === "confirmed")
    .reduce((sum, a) => sum + (a.quantity || 0), 0);

  const totalRevenue = attendees
    .filter((a) => a.status === "confirmed")
    .reduce((sum, a) => sum + (a.totalAmount || 0), 0);

  return (
    <main className="attendees-page">
      <Link to="/organizer/dashboard" className="attendees-back">
        <ArrowLeft size={17} /> Back to Dashboard
      </Link>

      <h1>Attendee Management</h1>
      <p className="attendees-event-name">{eventName}</p>

      {loading ? (
        <p>Loading attendees...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : (
        <>
          <div className="attendees-stats">
            <div className="attendees-stat">
              <Users />
              <h2>{attendees.length}</h2>
              <p>Total Bookings</p>
            </div>

            <div className="attendees-stat">
              <Ticket />
              <h2>{totalTickets}</h2>
              <p>Confirmed Tickets</p>
            </div>

            <div className="attendees-stat">
              <IndianRupee />
              <h2>₹{totalRevenue}</h2>
              <p>Confirmed Revenue</p>
            </div>
          </div>

          <section className="attendees-table-section">
            <h2>All Bookings</h2>

            {attendees.length === 0 ? (
              <p>No bookings have been made for this event yet.</p>
            ) : (
              <div className="attendees-table-wrapper">
                <table className="attendees-table">
                  <thead>
                    <tr>
                      <th>Attendee</th>
                      <th>Booking ID</th>
                      <th>Tickets</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Booking Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendees.map((attendee) => (
                      <tr key={attendee.bookingId}>
                        <td>
                          <strong>{attendee.name}</strong>
                          <small>{attendee.email}</small>
                        </td>
                        <td>{attendee.bookingId}</td>
                        <td>{attendee.quantity}</td>
                        <td>₹{attendee.totalAmount}</td>
                        <td>
                          <span className={`attendee-status ${attendee.status}`}>
                            {attendee.status}
                          </span>
                        </td>
                        <td>
                          {attendee.bookedAt
                            ? new Date(attendee.bookedAt).toLocaleDateString()
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Attendees;
