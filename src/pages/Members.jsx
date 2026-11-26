
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../services/firebase";
import "./Members.css";

function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const location = useLocation();

  const isAdminDirectory =
    location.pathname.startsWith("/admin");

  function getMemberProfilePath(memberId) {
    return isAdminDirectory
      ? `/admin/members/${memberId}`
      : `/members/${memberId}`;
  }

  useEffect(() => {
    async function loadMembers() {
      setLoading(true);
      setError("");

      try {
        const snapshot = await getDocs(
          collection(db, "publicMembers")
        );

        const memberList = snapshot.docs.map((document) => {
          const data = document.data();

          return {
            id: document.id,
            name: data.username || "Archive Member",
            photoURL: data.photoURL || null,
            submissionCount:
              Number(data.submissionCount) || 0,
          };
        });

        memberList.sort((a, b) =>
          a.name.localeCompare(b.name)
        );

        setMembers(memberList);
      } catch (err) {
        console.error("Error loading members:", err);

        setError(
          "Unable to load the member directory right now."
        );
      } finally {
        setLoading(false);
      }
    }

    loadMembers();
  }, []);

  const filteredMembers = members.filter((member) =>
    member.name
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <main className="members-page">
      <header className="members-header">
        <span className="members-eyebrow">
          THE ARCHIVE COMMUNITY
        </span>

        <h1>Members Directory</h1>

        <p>
          Explore the researchers and contributors who have
          helped build the Anomaly Archive.
        </p>
      </header>

      <section className="members-directory">
        <div className="members-directory-toolbar">
          <div>
            <h2>Archive Members</h2>

            <span className="members-count">
              {members.length}{" "}
              {members.length === 1 ? "member" : "members"}
            </span>
          </div>

          <input
            type="search"
            className="members-search"
            placeholder="Search members..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            aria-label="Search members"
          />
        </div>

        {loading ? (
          <div className="members-message">
            Loading member directory...
          </div>
        ) : error ? (
          <div className="members-message members-error">
            {error}
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="members-message">
            <h3>No members found</h3>

            <p>
              {search
                ? "Try a different search."
                : "No registered members are listed yet."}
            </p>
          </div>
        ) : (
          <div className="members-grid">
            {filteredMembers.map((member) => (
              <Link
                key={member.id}
                to={getMemberProfilePath(member.id)}
                className="member-directory-card"
              >
                <div className="member-directory-avatar">
                  {member.photoURL ? (
                    <img
                      src={member.photoURL}
                      alt={`${member.name}'s profile`}
                    />
                  ) : (
                    member.name.charAt(0).toUpperCase()
                  )}
                </div>

                <div className="member-directory-info">
                  <h3>{member.name}</h3>

                  <p>
                    {member.submissionCount}{" "}
                    {member.submissionCount === 1
                      ? "submission"
                      : "submissions"}
                  </p>
                </div>

                <span className="member-directory-arrow">
                  →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Members;
