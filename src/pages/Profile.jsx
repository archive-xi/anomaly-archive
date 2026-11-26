
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { db } from "../services/firebase";

import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import {
  User,
  Mail,
  ShieldCheck,
  Pencil,
  Save,
  X,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Crown,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

function Profile() {
  const { user, updateUsername, isAdmin } = useAuth();

  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(
    user?.displayName || ""
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [submissions, setSubmissions] = useState([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(true);
  const [submissionError, setSubmissionError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoadingSubmissions(false);
      return;
    }

    const fetchSubmissions = async () => {
      try {
        setLoadingSubmissions(true);
        setSubmissionError("");

        const submissionsQuery = query(
          collection(db, "encounters"),
          where("submittedBy", "==", user.uid)
        );

        const snapshot = await getDocs(submissionsQuery);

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
      } catch (err) {
        console.error("Unable to load submissions:", err);

        setSubmissionError(
          "Unable to load your submission history."
        );
      } finally {
        setLoadingSubmissions(false);
      }
    };

    fetchSubmissions();
  }, [user]);

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    try {
      setSaving(true);

      await updateUsername(username);

      setEditing(false);
      setSuccess("Your username has been updated.");
    } catch (err) {
      setError(err.message || "Unable to update username.");
    } finally {
      setSaving(false);
    }
  };

  const getStatus = (status) => {
    switch (status) {
      case "approved":
        return {
          label: "Approved",
          icon: <CheckCircle size={15} />,
          className: "approved",
        };

      case "rejected":
        return {
          label: "Rejected",
          icon: <XCircle size={15} />,
          className: "rejected",
        };

      default:
        return {
          label: "Pending Review",
          icon: <Clock size={15} />,
          className: "pending",
        };
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) {
      return "Date unavailable";
    }

    return timestamp.toDate().toLocaleDateString();
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p>Please sign in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* PROFILE HEADER */}

        <div className="profile-header">
          <div className="profile-avatar">
            <User size={32} />
          </div>

          <div>
            <span className="eyebrow">
              MEMBER ACCOUNT
            </span>

            <h1>
              {user.displayName || "Archive Member"}
            </h1>

            <p>
              Manage your Anomaly Archive account.
            </p>

            {isAdmin && (
              <div className="director-badge">
                <Crown size={14} />
                DIRECTOR
              </div>
            )}
          </div>
        </div>

        {/* DIRECTOR ACCESS */}

        {isAdmin && (
          <div className="director-access-card">
            <div className="director-access-icon">
              <LockKeyhole size={24} />
            </div>

            <div className="director-access-content">
              <span>ADMINISTRATIVE ACCESS</span>
              <h2>Director Portal</h2>
              <p>
                Access administrative tools, review submissions,
                and manage the Anomaly Archive.
              </p>
            </div>

            <Link
              to="/admin"
              className="director-access-link"
            >
              Open Portal
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* ACCOUNT INFORMATION */}

        <div className="profile-card">
          <div className="profile-card-heading">
            <h2>Account Information</h2>
          </div>

          {success && (
            <div className="profile-success">
              {success}
            </div>
          )}

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          {/* USERNAME */}

          <div className="profile-field">
            <div className="profile-field-icon">
              <User size={18} />
            </div>

            <div className="profile-field-content">
              <span>USERNAME</span>

              {editing ? (
                <form
                  onSubmit={handleSave}
                  className="username-form"
                >
                  <input
                    type="text"
                    value={username}
                    onChange={(e) =>
                      setUsername(e.target.value)
                    }
                    minLength={3}
                    maxLength={30}
                    required
                  />

                  <div className="username-actions">
                    <button
                      type="submit"
                      disabled={saving}
                    >
                      <Save size={15} />
                      {saving ? "Saving..." : "Save"}
                    </button>

                    <button
                      type="button"
                      className="cancel-edit"
                      onClick={() => {
                        setUsername(user.displayName || "");
                        setEditing(false);
                        setError("");
                      }}
                    >
                      <X size={15} />
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-field-value">
                  <strong>
                    {user.displayName || "Archive Member"}
                  </strong>

                  <button
                    className="edit-username-button"
                    onClick={() => {
                      setUsername(user.displayName || "");
                      setEditing(true);
                      setSuccess("");
                    }}
                  >
                    <Pencil size={14} />
                    Change
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* EMAIL */}

          <div className="profile-field">
            <div className="profile-field-icon">
              <Mail size={18} />
            </div>

            <div className="profile-field-content">
              <span>EMAIL ADDRESS</span>
              <strong>{user.email}</strong>
            </div>
          </div>

          {/* EMAIL VERIFICATION */}

          <div className="profile-field">
            <div className="profile-field-icon">
              <ShieldCheck size={18} />
            </div>

            <div className="profile-field-content">
              <span>EMAIL VERIFICATION</span>

              <strong>
                {user.emailVerified
                  ? "Verified"
                  : "Not verified"}
              </strong>
            </div>
          </div>

          {/* ACCOUNT ROLE */}

          <div className="profile-field">
            <div className="profile-field-icon">
              <Crown size={18} />
            </div>

            <div className="profile-field-content">
              <span>ACCOUNT ROLE</span>

              <strong>
                {isAdmin ? "Director" : "Archive Member"}
              </strong>
            </div>
          </div>
        </div>

        {/* SUBMISSION HISTORY */}

        <div className="profile-card submission-history">
          <div className="profile-card-heading">
            <div>
              <h2>My Submissions</h2>

              <p>
                Track the status of your archive contributions.
              </p>
            </div>

            <FileText size={23} />
          </div>

          {loadingSubmissions ? (
            <p className="submission-loading">
              Loading your submissions...
            </p>
          ) : submissionError ? (
            <div className="auth-error">
              {submissionError}
            </div>
          ) : submissions.length === 0 ? (
            <div className="empty-submissions">
              <FileText size={35} />

              <h3>No submissions yet</h3>

              <p>
                Your submitted encounters will appear here.
              </p>
            </div>
          ) : (
            <div className="submission-list">
              {submissions.map((submission) => {
                const status = getStatus(submission.status);

                return (
                  <div
                    className="submission-record"
                    key={submission.id}
                  >
                    <div className="submission-record-main">
                      <span className="submission-category">
                        {submission.category}
                      </span>

                      <h3>{submission.title}</h3>

                      <span className="submission-date">
                        Submitted{" "}
                        {formatDate(submission.createdAt)}
                      </span>
                    </div>

                    <div
                      className={`submission-status ${status.className}`}
                    >
                      {status.icon}
                      {status.label}
                    </div>

                    {/* VIEW APPROVED ENCOUNTER */}

                    {submission.status === "approved" && (
                      <Link
                        to={`/encounter/${submission.id}`}
                        className="submission-view-link"
                      >
                        View Encounter
                        <ArrowRight size={15} />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Profile;
