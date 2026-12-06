
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function CreateEvent() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technology",
    venue: "",
    date: "",
    price: "",
    totalTickets: "",
    image: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (new Date(formData.date) <= new Date()) {
      setError("Please select a future event date and time.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        price: Number(formData.price),
        totalTickets: Number(formData.totalTickets),
        availableTickets: Number(formData.totalTickets)
      };

      await api.post("/events", payload);

      alert("Event created successfully!");
      navigate("/organizer/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create event."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="create-event-page">
      <div className="create-event-container">
        <Link to="/organizer/dashboard">
          ← Back to Dashboard
        </Link>

        <h1>Create New Event</h1>
        <p>Fill in the details to publish your event.</p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit} className="create-event-form">
          <label>Event Title</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your event"
            rows="5"
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="Technology">Technology</option>
            <option value="Music">Music</option>
            <option value="Sports">Sports</option>
            <option value="Education">Education</option>
            <option value="Business">Business</option>
          </select>

          <label>Venue</label>
          <input
            name="venue"
            value={formData.venue}
            onChange={handleChange}
            placeholder="Enter event venue"
            required
          />

          <label>Date and Time</label>
          <input
            type="datetime-local"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
              .toISOString().slice(0, 16)}
            required
          />

          <label>Ticket Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="0"
            placeholder="Enter ticket price"
            required
          />

          <label>Total Tickets</label>
          <input
            type="number"
            name="totalTickets"
            value={formData.totalTickets}
            onChange={handleChange}
            min="1"
            placeholder="Enter ticket quantity"
            required
          />

          <label>Event Image URL (Optional)</label>
          <input
            type="url"
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/event-image.jpg"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating Event..." : "Create Event"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default CreateEvent;
