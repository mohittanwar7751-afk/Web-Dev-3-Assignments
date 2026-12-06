
import { CalendarDays, MapPin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";

function EventCard({ event }) {
  return (
    <Link to={`/events/${event._id}`} className="event-card">
      <div className="event-image">
        {event.image ? (
          <img src={event.image} alt={event.title} />
        ) : (
          <div className="event-placeholder">
            <Ticket size={45} />
            <span>EVENTIFY</span>
          </div>
        )}
        <span className="event-category">{event.category}</span>
      </div>

      <div className="event-info">
        <h3>{event.title}</h3>
        <p className="event-description">{event.description}</p>

        <div className="event-detail">
          <CalendarDays size={16} />
          {new Date(event.date).toLocaleDateString("en-IN")}
        </div>

        <div className="event-detail">
          <MapPin size={16} />
          {event.venue}
        </div>

        <div className="event-card-bottom">
          <div>
            <span className="price-label">Ticket Price</span>
            <h3>₹{event.price}</h3>
          </div>
          <span className="available">
            {event.availableTickets} tickets left
          </span>
        </div>
      </div>
    </Link>
  );
}

export default EventCard;
