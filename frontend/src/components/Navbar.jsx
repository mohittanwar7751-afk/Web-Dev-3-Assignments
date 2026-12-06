import { Link, useNavigate } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <CalendarDays size={25} />
        Eventify<span>.</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/events">Explore Events</Link>

        {user?.role === "organizer" && (
          <Link to="/dashboard">Dashboard</Link>
        )}
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="welcome">Hi, {user.name}</span>
            <button className="btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="login-link">Login</Link>
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;