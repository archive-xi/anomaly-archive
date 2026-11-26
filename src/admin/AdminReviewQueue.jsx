
import { useEffect, useMemo, useState } from "react";

import {
  collection,
  getDocs,
  query,
  where,
  doc,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";

import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";

import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  MapPin,
  Calendar,
  Users,
  RefreshCw,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

function AdminReviewQueue() {
  const { user } = useAuth();

  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError("");

      const pendingQuery = query(
        collection(db, "encounters"),
        where("status", "==", "pending")
      );

      const snapshot = await getDocs(pendingQuery);

      const records = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      records.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      });

      setSubmissions(records);

      setSelected((current) => {
        if (!current) return null;

        return records.find(
          (record) => record.id === current.id
        ) || null;
      });
    } catch (err) {
      console.error("Review queue loading error:", err);
      setError("Unable to load pending submissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const filteredSubmissions = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return submissions;

    return submissions.filter((submission) =>
      [
        submission.title,
        submission.category,
        submission.location,
        submission.description,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [submissions, search]);

  const formatDate = (value) => {
    if (!value) return "Not provided";

    if (value.toDate) {
      return value.toDate().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    }

    if (typeof value === "string") {
      return value || "Not provided";
    }

    return "Not provided";
  };

  const handleDecision = async (decision) => {
    if (!selected || !user || processing) return;

    const action = decision === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${selected.title}"?`
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setError("");
      setSuccess("");

      if (!selected.submittedBy) {
        throw new Error("Submission is missing its submitter UID.");
      }

      const originalRef = doc(db, "encounters", selected.id);
      const notificationRef = doc(
        collection(db, "users", selected.submittedBy, "notifications")
      );
      const batch = writeBatch(db);

      const notification = {
        type:
          decision === "approved"
            ? "encounter_approved"
            : "encounter_rejected",
        title:
          decision === "approved"
            ? "Encounter Approved"
            : "Encounter Not Approved",
        message:
          decision === "approved"
            ? "Your encounter report has been approved and published to the public archive."
            : "Your encounter report was not approved for publication. You can review your report in your profile.",
        encounterId: selected.id,
        createdAt: serverTimestamp(),
        read: false,
      };

      if (decision === "approved") {
        const publicRef = doc(
          db,
          "publicEncounters",
          selected.id
        );

        // Only approved public fields are copied.
        // Witness and administrative information stays private.
        const publicRecord = {
          title: selected.title,
          category: selected.category,
          date: selected.date || "",
          location: selected.location || "",
          description: selected.description,
          frequency: selected.frequency || "",
          createdAt: selected.createdAt || null,
          publishedAt: serverTimestamp(),
          status: "approved",
        };

        batch.set(publicRef, publicRecord);

        batch.update(originalRef, {
          status: "approved",
          reviewedAt: serverTimestamp(),
          reviewedBy: user.uid,
        });

        batch.set(notificationRef, notification);
        await batch.commit();

        setSuccess(
          "Encounter approved, published, and notification sent."
        );
      } else {
        batch.update(originalRef, {
          status: "rejected",
          reviewedAt: serverTimestamp(),
          reviewedBy: user.uid,
        });

        batch.set(notificationRef, notification);
        await batch.commit();

        setSuccess(
          "Encounter rejected and notification sent. The original submission has been preserved."
        );
      }

      setSubmissions((previous) =>
        previous.filter((item) => item.id !== selected.id)
      );

      setSelected(null);
    } catch (err) {
      console.error("Review decision failed:", err);

      setError(
        "Unable to process this submission. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="review-page">
      <div className="review-heading">
        <div>
          <span className="eyebrow">
            ARCHIVE MANAGEMENT / MODERATION
          </span>

          <h2>Submission Review Queue</h2>

          <p>
            Examine incoming encounter reports and determine
            whether they should enter the public archive.
          </p>
        </div>

        <button
          className="review-refresh"
          onClick={fetchSubmissions}
          disabled={loading || processing}
        >
          <RefreshCw size={16} />
          Refresh Queue
        </button>
      </div>

      {error && (
        <div className="review-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="review-alert success">
          <CheckCircle size={17} />
          {success}
        </div>
      )}

      <div className="review-summary">
        <div className="review-summary-icon">
          <Clock size={22} />
        </div>

        <div>
          <span>PENDING SUBMISSIONS</span>
          <strong>
            {loading ? "—" : submissions.length}
          </strong>
        </div>

        <div className="review-summary-note">
          Awaiting Director review
        </div>
      </div>

      <div className="review-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search by title, classification, location, or account..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="review-workspace">
        <section className="review-list-panel">
          <div className="review-panel-heading">
            <h3>Incoming Reports</h3>
            <span>{filteredSubmissions.length} RESULTS</span>
          </div>

          {loading ? (
            <div className="review-empty">
              Loading pending submissions...
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="review-empty">
              <FileText size={32} />

              <h3>
                {submissions.length === 0
                  ? "Queue is clear"
                  : "No matching submissions"}
              </h3>

              <p>
                {submissions.length === 0
                  ? "There are currently no reports awaiting review."
                  : "Try a different search term."}
              </p>
            </div>
          ) : (
            <div className="review-list">
              {filteredSubmissions.map((submission) => (
                <button
                  type="button"
                  className={`review-list-item ${
                    selected?.id === submission.id ? "selected" : ""
                  }`}
                  key={submission.id}
                  onClick={() => setSelected(submission)}
                >
                  <div className="review-item-top">
                    <span>{submission.category}</span>
                    <Clock size={14} />
                  </div>

                  <h4>{submission.title}</h4>

                  <div className="review-item-bottom">
                    <span>
                      {formatDate(submission.createdAt)}
                    </span>

                    <span className="review-pending-label">
                      PENDING
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="review-details-panel">
          {!selected ? (
            <div className="review-details-empty">
              <FileText size={42} />
              <h3>Select a Submission</h3>

              <p>
                Choose a report from the incoming queue
                to examine its details.
              </p>
            </div>
          ) : (
            <div className="review-details">
              <div className="review-details-header">
                <div>
                  <span className="eyebrow">
                    SUBMISSION DETAILS
                  </span>

                  <h3>{selected.title}</h3>
                </div>

                <button
                  className="review-back-button"
                  onClick={() => setSelected(null)}
                >
                  <ArrowLeft size={15} />
                  Back
                </button>
              </div>

              <div className="review-detail-meta">
                <div>
                  <FileText size={16} />
                  <span>{selected.category}</span>
                </div>

                <div>
                  <Calendar size={16} />
                  <span>
                    Encounter date: {formatDate(selected.date)}
                  </span>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>
                    {selected.location || "Location not provided"}
                  </span>
                </div>

                <div>
                  <Users size={16} />
                  <span>
                    {selected.witnesses ||
                      "Witness information not provided"}
                  </span>
                </div>
              </div>

              <div className="review-account-section">
                <span>SUBMITTER UID</span>
                <p>{selected.submittedBy}</p>
              </div>

              <div className="review-report-section">
                <h4>ORIGINAL ENCOUNTER ACCOUNT</h4>

                <p className="review-description">
                  {selected.description}
                </p>
              </div>

              <div className="review-report-section">
                <h4>FREQUENCY OF ACTIVITY</h4>
                <p>
                  {selected.frequency || "Not provided"}
                </p>
              </div>

              <div className="review-report-section">
                <h4>ADDITIONAL OBSERVATIONS</h4>
                <p>
                  {selected.observations ||
                    "No additional observations provided."}
                </p>
              </div>

              <div className="review-preservation-notice">
                <ShieldCheck size={18} />

                <p>
                  The original submission will be preserved.
                  Approval creates a separate public record
                  containing only approved publication fields.
                  Witness information and internal observations
                  remain in the private submission.
                </p>
              </div>

              <div className="review-decision-actions">
                <button
                  className="review-reject-button"
                  disabled={processing}
                  onClick={() => handleDecision("rejected")}
                >
                  <XCircle size={17} />
                  {processing
                    ? "Processing..."
                    : "Reject Submission"}
                </button>

                <button
                  className="review-approve-button"
                  disabled={processing}
                  onClick={() => handleDecision("approved")}
                >
                  <CheckCircle size={17} />
                  {processing
                    ? "Publishing..."
                    : "Approve & Publish"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminReviewQueue;
