
import { Link } from "react-router-dom";
import {
  Archive,
  Search,
  FilePlus2,
  Shield,
  Database,
  ArrowRight,
  Eye
} from "lucide-react";

function Home() {
  return (
    <div className="home-page">

      <section className="hero">
        <div className="hero-content">
          <div className="classification">
            <span className="status-dot"></span>
            ANOMALY ARCHIVE // PUBLIC ACCESS
          </div>

          <h1>
            THE WORLD IS
            <span> NOT FULLY EXPLAINED.</span>
          </h1>

          <p className="hero-description">
            A growing archive of allegedly true paranormal encounters,
            unexplained phenomena, and extraordinary experiences.
            Document the unexplained. Explore the unknown.
          </p>

          <div className="hero-actions">
            <Link to="/browse" className="primary-button">
              <Search size={18} />
              Explore the Archive
            </Link>

            <Link to="/submit" className="secondary-button">
              <FilePlus2 size={18} />
              Submit an Encounter
            </Link>
          </div>

          <div className="hero-meta">
            <span><Shield size={15} /> Independent Archive</span>
            <span><Database size={15} /> Research Database</span>
            <span><Eye size={15} /> Community Reports</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="archive-symbol">
            <Archive size={90} strokeWidth={1} />
            <div className="symbol-ring"></div>
          </div>
          <div className="visual-caption">
            <span>ARCHIVE SYSTEM</span>
            <strong>AA // EST. 2026</strong>
            <span>DOCUMENTING THE UNKNOWN</span>
          </div>
        </div>
      </section>

      <section className="archive-intro">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE ARCHIVE</span>
            <h2>Explore the Unexplained</h2>
          </div>
          <Link to="/browse" className="text-link">
            Browse All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon">
              <Archive size={25} />
            </div>
            <span className="feature-number">01 / DISCOVER</span>
            <h3>Encounter Archive</h3>
            <p>
              Explore accounts of paranormal activity,
              unusual sightings, and unexplained experiences.
            </p>
            <Link to="/browse">Explore records <ArrowRight size={15} /></Link>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <Search size={25} />
            </div>
            <span className="feature-number">02 / INVESTIGATE</span>
            <h3>Search the Unknown</h3>
            <p>
              Discover encounters through searchable
              categories, keywords, and shared characteristics.
            </p>
            <Link to="/browse">Search encounters <ArrowRight size={15} /></Link>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <FilePlus2 size={25} />
            </div>
            <span className="feature-number">03 / CONTRIBUTE</span>
            <h3>Submit Your Encounter</h3>
            <p>
              Have you experienced something unexplained?
              Preserve your account in the archive.
            </p>
            <Link to="/submit">Submit a report <ArrowRight size={15} /></Link>
          </article>
        </div>
      </section>

      <section className="archive-notice">
        <div className="notice-icon">
          <Shield size={27} />
        </div>
        <div>
          <span className="eyebrow">OUR PURPOSE</span>
          <h2>Every Account Deserves Documentation.</h2>
          <p>
            Anomaly Archive exists to collect, preserve, and
            organize firsthand accounts of the unexplained.
            Reports are archived for research and historical
            reference. Submission does not constitute verification.
          </p>
        </div>
      </section>

    </div>
  );
}

export default Home;
