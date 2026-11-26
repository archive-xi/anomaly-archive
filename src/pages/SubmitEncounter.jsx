
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  FilePlus2,
  MapPin,
  Calendar,
  Users,
  FileText,
  ArrowLeft,
  Send,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { db } from "../services/firebase";
import {
  collection,
  doc,
  writeBatch,
  serverTimestamp,
  increment,
} from "firebase/firestore";

const categories = [
  "Apparitions",
  "Shadow Figures",
  "UFO / UAP",
  "Cryptids",
  "Unexplained Sounds",
  "Miracles & Divine Intervention",
  "Angelic Encounters",
  "Demonic Encounters",
  "Religious Phenomena",
  "Haunted Locations",
  "Possession & Oppression",
  "Time Anomalies",
  "Other Phenomena",
];

function SubmitEncounter() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    category: "",
    date: "",
    location: "",
    description: "",
    witnesses: "",
    frequency: "",
    observations: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      setError("You must be logged in to submit an encounter.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const encounterRef = doc(collection(db, "encounters"));
      const memberRef = doc(db, "publicMembers", user.uid);

      const batch = writeBatch(db);

      batch.set(encounterRef, {
        ...form,
        submittedBy: user.uid,
        status: "pending",
        createdAt: serverTimestamp(),
      });

      batch.set(
        memberRef,
        {
          uid: user.uid,
          username: user.displayName || "Archive Member",
          photoURL: user.photoURL || null,
          submissionCount: increment(1),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      await batch.commit();

      navigate("/profile", {
        state: { submissionSuccess: true },
      });
    } catch (err) {
      console.error("Error submitting encounter:", err);
      setError("Failed to submit encounter. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="placeholder-page">
        <h1>Account Required</h1>
        <p>You must sign in to submit an encounter.</p>
        <Link to="/login" className="primary-button">
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="submission-page">
      <div className="submission-container">
        <Link to="/browse" className="back-link">
          <ArrowLeft size={16} />
          Return to Archive
        </Link>

        <div className="submission-heading">
          <div className="submission-icon">
            <FilePlus2 size={30} />
          </div>

          <span className="eyebrow">ARCHIVE CONTRIBUTION</span>
          <h1>Submit an Encounter</h1>

          <p>
            Document your experience. Your account will be
            preserved in the Anomaly Archive for review.
          </p>
        </div>

        <div className="submission-notice">
          <FileText size={19} />
          <p>
            Submissions are initially private and remain
            under review until approved by an administrator.
          </p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <form
          className="submission-form"
          onSubmit={handleSubmit}
        >
          <div className="form-section">
            <h2>01 / Encounter Information</h2>

            <label htmlFor="title">ENCOUNTER TITLE *</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="Give your encounter a title"
              value={form.title}
              onChange={handleChange}
              maxLength={120}
              minLength={3}
              required
            />

            <label htmlFor="category">CLASSIFICATION *</label>
            <select
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a classification</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <label htmlFor="date">
              <Calendar size={14} /> DATE OF ENCOUNTER
            </label>
            <input
              id="date"
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
            />

            <label htmlFor="location">
              <MapPin size={14} /> LOCATION
            </label>
            <input
              id="location"
              name="location"
              type="text"
              placeholder="City, State, or general location"
              value={form.location}
              onChange={handleChange}
              maxLength={200}
            />
          </div>

          <div className="form-section">
            <h2>02 / Encounter Description</h2>

            <label htmlFor="description">FULL ACCOUNT *</label>

            <textarea
              id="description"
              name="description"
              placeholder="Describe your experience in as much detail as possible. What happened? What did you see, hear, or experience?"
              value={form.description}
              onChange={handleChange}
              minLength={20}
              maxLength={10000}
              rows={9}
              required
            />

            <div className="character-count">
              {form.description.length}/10,000 characters
            </div>
          </div>

          <div className="form-section">
            <h2>03 / Additional Information</h2>

            <label htmlFor="witnesses">
              <Users size={14} /> OTHER WITNESSES
            </label>

            <input
              id="witnesses"
              name="witnesses"
              type="text"
              placeholder="Were other people present?"
              value={form.witnesses}
              onChange={handleChange}
            />

            <label htmlFor="frequency">
              FREQUENCY OF ACTIVITY
            </label>

            <select
              id="frequency"
              name="frequency"
              value={form.frequency}
              onChange={handleChange}
            >
              <option value="">Select frequency</option>
              <option value="One-time occurrence">
                One-time occurrence
              </option>
              <option value="Occasional">Occasional</option>
              <option value="Recurring">Recurring</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Unknown">Unknown</option>
            </select>

            <label htmlFor="observations">
              ADDITIONAL OBSERVATIONS
            </label>

            <textarea
              id="observations"
              name="observations"
              placeholder="Additional details, context, or observations..."
              value={form.observations}
              onChange={handleChange}
              maxLength={3000}
              rows={4}
            />
          </div>

          <div className="submission-notice">
            <FileText size={19} />
            <p>
              By submitting, you confirm that this account
              represents your experience or an experience
              you are authorized to report. Submission does
              not establish that the reported events are verified.
            </p>
          </div>

          <button
            type="submit"
            className="submission-button"
            disabled={submitting}
          >
            <Send size={17} />
            {submitting
              ? "Submitting Encounter..."
              : "Submit Encounter"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SubmitEncounter;
