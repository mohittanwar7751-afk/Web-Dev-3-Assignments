
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import api from "../services/api";
import EventCard from "../components/EventCard";

function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, category]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/events", {
        params: { search, category }
      });

      setEvents(response.data.events || response.data);
    } catch (err) {
      setError("Unable to load events. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="events-page">
      <section className="events-heading">
        <span className="section-tag">DISCOVER EXPERIENCES</span>
        <h1>Explore <span>Events</span></h1>
        <p>Find your next experience and make unforgettable memories.</p>
      </section>

      <div className="event-filters">
        <div className="search-box">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          <option value="Technology">Technology</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Education">Education</option>
          <option value="Business">Business</option>
        </select>
      </div>

      {loading ? (
        <p className="empty-message">Loading events...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : events.length === 0 ? (
        <p className="empty-message">No events found. Try another search.</p>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Events;
