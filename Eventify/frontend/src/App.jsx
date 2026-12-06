
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Dashboard from "./pages/Dashboard";
import Payment from "./pages/Payment";
import OrganizerDashboard from "./pages/OrganizerDashboard";
import CreateEvent from "./pages/CreateEvent";
import Attendees from "./pages/Attendees";
import EditEvent from "./pages/EditEvent";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:id" element={<EventDetails />} />
        <Route path="/booking/:bookingId" element={<Payment />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/organizer/create-event" element={<CreateEvent />} />
        <Route path="/organizer/events/:id/attendees" element={<Attendees />} />
        <Route
          path="/organizer/edit-event/:id"
          element={<EditEvent />}
        />

        {/* Organizer Dashboard */}
        <Route
          path="/organizer/dashboard"
          element={<OrganizerDashboard />}
        />
      </Routes>
    </>
  );
}

export default App;
