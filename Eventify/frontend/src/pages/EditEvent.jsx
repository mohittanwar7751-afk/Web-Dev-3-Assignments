
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Technology",
    venue: "",
    date: "",
    price: "",
    image: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await api.get(`/events/${id}`);
        const event = response.data.event || response.data;

        setFormData({
          title: event.title || "",
          description: event.description || "",
          category: event.category || "Technology",
          venue: event.venue || "",
          date: event.date
            ? new Date(event.date).toISOString().slice(0, 16)
            : "",
          price: event.price ?? "",
          image: event.image || ""
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load event."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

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

    if (Number(formData.price) < 0) {
      setError("Ticket price cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      await api.put(`/events/${id}`, {
        ...formData,
        price: Number(formData.price)
      });

      alert("Event updated successfully!");
      navigate("/organizer/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update event."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p>Loading event details...</p>;
  }

  return (
    <main className="create-event-page">
      <div className="create-event-container">
        <Link to="/organizer/dashboard">
          ← Back to Dashboard
        </Link>

        <h1>Edit Event</h1>
        <p>Update your event details below.</p>

        {error && <p className="error-message">{error}</p>}

        {!error || formData.title ? (
          <form onSubmit={handleSubmit} className="create-event-form">
            <label>Event Title</label>
            <input
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />

            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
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
              required
            />

            <label>Date and Time</label>
            <input
              type="datetime-local"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <label>Ticket Price (₹)</label>
            <input
              type="number"
              name="price"
              min="0"
              value={formData.price}
              onChange={handleChange}
              required
            />

            <label>Event Image URL</label>
            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />

            <button type="submit" disabled={saving}>
              {saving ? "Saving Changes..." : "Update Event"}
            </button>
          </form>
        ) : null}
      </div>
    </main>
  );
}

export default EditEvent;
