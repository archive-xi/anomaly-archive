
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";

import "./MemberProfile.css";
import { db } from "../services/firebase";

function formatDate(dateValue) {
  if (!dateValue) return "Date unknown";

  const date =
    typeof dateValue.toDate === "function"
      ? dateValue.toDate()
      : new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Date unknown";

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function MemberProfile() {
  const { id } = useParams();
  const location = useLocation();

  const isAdminProfile = location.pathname.startsWith("/admin");

  const membersPath = isAdminProfile
    ? "/admin/members"
    : "/members";

  const browsePath = isAdminProfile
    ? "/admin"
    : "/browse";

  const [member, setMember] = useState(null);
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadMemberProfile() {
      setLoading(true);
      setError("");

      try {
        const memberRef = doc(db, "publicMembers", id);
        const memberSnapshot = await getDoc(memberRef);

        if (!memberSnapshot.exists()) {
          setError("This member profile could not be found.");
          setMember(null);
          setEncounters([]);
          return;
        }

        const memberData = memberSnapshot.data();

        setMember({
          id: memberSnapshot.id,
          name: memberData.username || "Archive Member",
          photoURL: memberData.photoURL || null,
          submissionCount:
            Number(memberData.submissionCount) || 0,
          createdAt: memberData.createdAt || null,
        });

        const encountersQuery = query(
          collection(db, "publicEncounters"),
          where("contributorId", "==", id)
        );

        const snapshot = await getDocs(encountersQuery);

        const memberEncounters = snapshot.docs
          .map((document) => ({
            id: document.id,
            ...document.data(),
          }))
          .filter((encounter) => encounter.status === "approved");

        memberEncounters.sort((a, b) => {
          const dateA = a.publishedAt?.toDate
            ? a.publishedAt.toDate().getTime()
            : 0;

          const dateB = b.publishedAt?.toDate
            ? b.publishedAt.toDate().getTime()
            : 0;

          return dateB - dateA;
        });

        setEncounters(memberEncounters);
      } catch (err) {
        console.error("Error loading member profile:", err);
        setError("Unable to load this member profile right now.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadMemberProfile();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="member-profile-page">
        <div className="member-profile-loading">
          Loading member profile...
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="member-profile-page">
        <div className="member-profile-error">
          <h2>Profile Unavailable</h2>
          <p>{error || "This member profile could not be found."}</p>

          <Link to={membersPath}>
            Return to Members
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="member-profile-page">
      <div className="member-profile-header">
        <div className="member-profile-avatar">
          {member.photoURL ? (
            <img
              src={member.photoURL}
              alt={`${member.name}'s profile`}
            />
          ) : (
            member.name.charAt(0).toUpperCase()
          )}
        </div>

        <div className="member-profile-heading">
          <span className="member-profile-eyebrow">
            ANOMALY ARCHIVE MEMBER
          </span>

          <h1>{member.name}</h1>

          <p>
            {encounters.length} approved{" "}
            {encounters.length === 1
              ? "encounter"
              : "encounters"}{" "}
            contributed
          </p>

          {member.createdAt && (
            <p>
              Member since {formatDate(member.createdAt)}
            </p>
          )}
        </div>
      </div>

      <section className="member-encounters-section">
        <div className="member-section-heading">
          <h2>Public Contributions</h2>
          <span>{encounters.length} records</span>
        </div>

        {encounters.length === 0 ? (
          <div className="member-empty-state">
            <h3>No public contributions yet</h3>
            <p>
              This member has no approved encounters available
              in the public archive.
            </p>
          </div>
        ) : (
          <div className="member-encounters-grid">
            {encounters.map((encounter) => (
              <Link
                key={encounter.id}
                to={`/encounter/${encounter.id}`}
                className="member-encounter-card"
              >
                <div className="member-encounter-card-top">
                  <span className="member-encounter-category">
                    {encounter.category || "Uncategorized"}
                  </span>

                  <span className="member-encounter-date">
                    {formatDate(encounter.date)}
                  </span>
                </div>

                <h3>{encounter.title || "Untitled Encounter"}</h3>

                <p>
                  {encounter.location || "Location not specified"}
                </p>

                <span className="member-encounter-link">
                  View Encounter →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Link
        to={membersPath}
        className="member-profile-back-link"
      >
        ← Back to Members
      </Link>

      {!isAdminProfile && (
        <Link
          to={browsePath}
          className="member-profile-back-link"
        >
          Back to Browse
        </Link>
      )}
    </div>
  );
}

export default MemberProfile;
