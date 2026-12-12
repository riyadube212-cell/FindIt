
import heroImage from '/assets/findit-hero.png'
import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  return (
    <div className="home-page">

      <section className="hero">
  <div className="hero-content">
    <span className="hero-tag">
      LOST SOMETHING? LET'S FIND IT.
    </span>

    <h1>
      Lost it today.
      <br />
      <span>Find it tomorrow.</span>
    </h1>

    <p className="hero-description">
  Lost something on campus?
  <br />
  FindIt makes it easier to report, discover and recover
  lost belongings — all in one place.
</p>

<div className="hero-actions">
  <Link to="/report-lost" className="primary-btn">
    Report an Item
  </Link>

  <Link to="/items" className="outline-btn">
    Browse Listings →
  </Link>
</div>
  </div>

  <div className="hero-visual">
    <img
      src={heroImage}
      alt="Two students reconnecting over a lost belonging on campus"
    />
  </div>
</section>

      <section className="quick-actions">
        <div className="action-card">
          <div className="action-icon">📦</div>
          <h3>Lost Something?</h3>
          <p>Tell us what you lost and where you last saw it.</p>
          <Link to="/report-lost">Report Lost Item →</Link>
        </div>

        <div className="action-card">
          <div className="action-icon">🤝</div>
          <h3>Found Something?</h3>
          <p>Help someone recover their missing belongings.</p>
          <Link to="/report-found">Report Found Item →</Link>
        </div>

        <div className="action-card">
          <div className="action-icon">🔍</div>
          <h3>Looking for an Item?</h3>
          <p>Explore reports and search for matching belongings.</p>
          <Link to="/items">Browse Items →</Link>
        </div>
      </section>

      <section className="how-section">
        <span className="section-tag">SIMPLE PROCESS</span>
        <h2>How FindIt Works</h2>
        <p className="section-description">
          Three simple steps to bring lost belongings back home.
        </p>

        <div className="steps-container">
          <div className="step">
            <span>01</span>
            <h3>Report</h3>
            <p>Submit details about your lost or found item.</p>
          </div>

          <div className="step">
            <span>02</span>
            <h3>Discover</h3>
            <p>Browse listings and identify possible matches.</p>
          </div>

          <div className="step">
            <span>03</span>
            <h3>Reconnect</h3>
            <p>Submit a claim and work towards recovering your item.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to find what's missing?</h2>
        <p>Start your search or help someone recover their belongings.</p>
        <Link to="/items" className="primary-btn">Explore FindIt →</Link>
      </section>

    </div>
  )
}

export default Home
