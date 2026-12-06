import { Link } from "react-router-dom";
import { ArrowRight, Ticket, Sparkles } from "lucide-react";

function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">
            <Sparkles size={15} />
            Discover experiences that matter
          </div>

          <h1>
            Your next great
            <br />
            experience starts <span>here.</span>
          </h1>

          <p>
            Discover amazing events, book your tickets,
            and create unforgettable memories with Eventify.
          </p>

          <div className="hero-actions">
            <Link to="/events" className="btn-primary">
              Explore Events <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="btn-outline">
              Become a Member
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <h3>Discover</h3>
              <p>New experiences</p>
            </div>
            <div>
              <h3>Book</h3>
              <p>Tickets easily</p>
            </div>
            <div>
              <h3>Enjoy</h3>
              <p>Every moment</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-circle"></div>
          <div className="ticket-card">
            <Ticket size={45} />
            <h2>Make Memories</h2>
            <p>Experiences worth remembering.</p>
            <div className="ticket-line"></div>
            <span>EVENTIFY • YOUR EVENT JOURNEY</span>
          </div>
        </div>
      </section>

      <section className="home-bottom">
        <p>FIND YOUR NEXT EXPERIENCE</p>
        <h2>Something exciting is waiting for you.</h2>
        <Link to="/events">
          Browse all events <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}

export default Home;