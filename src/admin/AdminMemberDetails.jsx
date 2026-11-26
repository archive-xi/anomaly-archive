
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import { db } from "../services/firebase";

import {
  ArrowLeft,
  User,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

function AdminMemberDetails() {
  const { id } = useParams();

  const [member, setMember] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMember = async () => {
    try {
      setLoading(true);
      setError("");

      // Load public member profile and private user profile.
      const [publicMemberSnapshot, userSnapshot] =
        await Promise.all([
          getDoc(doc(db, "publicMembers", id)),
          getDoc(doc(db, "users", id)),
        ]);

      const publicMember = publicMemberSnapshot.exists()
        ? publicMemberSnapshot.data()
        : {};

      const privateUser = userSnapshot.exists()
        ? userSnapshot.data()
        : {};

      setMember({
        uid: id,
        username:
          publicMember.username ||
          privateUser.username ||
          privateUser.displayName ||
          "Archive Member",
        photoURL:
          publicMember.photoURL ||
          privateUser.photoURL ||
          "",
        createdAt:
          publicMember.createdAt ||
          privateUser.createdAt ||
          null,
      });

      // Load every encounter submitted by this member.
      const memberSubmissionsQuery = query(
        collection(db, "encounters"),
        where("submittedBy", "==", id)
      );

      const submissionSnapshot = await getDocs(
        memberSubmissionsQuery
      );

      const records = submissionSnapshot.docs.map(
        (document) => ({
          id: document.id,
          ...document.data(),
        })
      );

      // Newest submissions first.
      records.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      });

      setSubmissions(records);
    } catch (err) {
      console.error("Member details loading error:", err);

      setError(
        "Unable to load this member's information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadMember();
    }
  }, [id]);

  const formatDate = (value) => {
    if (!value) return "Not available";

    let date;

    if (value?.toDate) {
      date = value.toDate();
    } else {
      date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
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

      case "pending":
        return {
          label: "Pending Review",
          icon: <Clock size={15} />,
          className: "pending",
        };

      default:
        return {
          label: status || "Unknown",
          icon: <FileText size={15} />,
          className: "unknown",
        };
    }
  };

  const pendingCount = submissions.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedCount = submissions.filter(
    (item) => item.status === "approved"
  ).length;

  const rejectedCount = submissions.filter(
    (item) => item.status === "rejected"
  ).length;

  if (loading) {
    return (
      <div className="review-page">
        <div className="review-empty">
          <RefreshCw size={24} />
          <p>Loading member details...</p>
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="review-page">
        <div className="review-heading">
          <div>
            <h2>Member Details</h2>
            <p>{error || "Member not found."}</p>
          </div>
        </div>

        <Link
          to="/admin/members"
          className="review-back-button"
        >
          <ArrowLeft size={16} />
          Back to Members
        </Link>
      </div>
    );
  }

  return (
    <div className="review-page admin-member-details">
      {/* PAGE HEADER */}

      <div className="review-heading">
        <div>
          <span className="eyebrow">
            DIRECTOR PORTAL / MEMBER MANAGEMENT
          </span>

          <h2>Member Details</h2>

          <p>
            View account information and submission history.
          </p>
        </div>

        <Link
          to="/admin/members"
          className="review-back-button"
        >
          <ArrowLeft size={16} />
          Back to Members
        </Link>
      </div>

      {/* MEMBER PROFILE */}

      <section className="review-details-panel">
        <div className="review-details">
          <div className="review-details-header">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
              }}
            >
              <div
                className="admin-member-avatar"
                style={{
                  width: "76px",
                  height: "76px",
                  borderRadius: "50%",
                  overflow: "hidden",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "#202020",
                  flexShrink: 0,
                }}
              >
                {member.photoURL ? (
                  <img
                    src={member.photoURL}
                    alt={`${member.username}'s profile`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <User size={34} />
                )}
              </div>

              <div>
                <span className="eyebrow">
                  ARCHIVE MEMBER
                </span>

                <h3>{member.username}</h3>

                <p>Member ID: {member.uid}</p>
              </div>
            </div>
          </div>

          <div className="review-detail-meta">
            <div>
              <Calendar size={16} />
              <span>
                Joined: {formatDate(member.createdAt)}
              </span>
            </div>

            <div>
              <FileText size={16} />
              <span>
                Total submissions: {submissions.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SUBMISSION STATISTICS */}

      <div className="review-summary">
        <div>
          <span>TOTAL SUBMISSIONS</span>
          <strong>{submissions.length}</strong>
        </div>

        <div>
          <span>PENDING</span>
          <strong>{pendingCount}</strong>
        </div>

        <div>
          <span>APPROVED</span>
          <strong>{approvedCount}</strong>
        </div>

        <div>
          <span>REJECTED</span>
          <strong>{rejectedCount}</strong>
        </div>
      </div>

      {/* SUBMISSION HISTORY */}

      <section className="review-list-panel">
        <div className="review-panel-heading">
          <h3>Submission History</h3>
          <span>{submissions.length} RECORDS</span>
        </div>

        {submissions.length === 0 ? (
          <div className="review-empty">
            <FileText size={32} />

            <h3>No Submissions</h3>

            <p>
              This member has not submitted any encounter
              reports.
            </p>
          </div>
        ) : (
          <div className="review-list">
            {submissions.map((submission) => {
              const status = getStatus(
                submission.status
              );

              return (
                <article
                  className="review-list-item"
                  key={submission.id}
                >
                  <div className="review-item-top">
                    <span>
                      {submission.category ||
                        "Unclassified"}
                    </span>

                    <span
                      className={`review-status-label ${status.className}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  </div>

                  <h4>
                    {submission.title ||
                      "Untitled Submission"}
                  </h4>

                  <div className="review-item-bottom">
                    <span>
                      Submitted:{" "}
                      {formatDate(submission.createdAt)}
                    </span>
                  </div>

                  {submission.status === "pending" && (
                    <div style={{ marginTop: "12px" }}>
                      <Link
                        to={`/admin/reviews?encounter=${encodeURIComponent(
                          submission.id
                        )}`}
                        className="review-back-button"
                      >
                        <ExternalLink size={15} />
                        Review Submission
                      </Link>
                    </div>
                  )}

                  {submission.status === "approved" && (
                    <div style={{ marginTop: "12px" }}>
                      <Link
                        to={`/encounters/${submission.id}`}
                        className="review-back-button"
                      >
                        <ExternalLink size={15} />
                        View Public Record
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminMemberDetails;
