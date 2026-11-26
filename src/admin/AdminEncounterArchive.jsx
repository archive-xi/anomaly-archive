
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  collection,
  getDocs,
} from "firebase/firestore";

import { db } from "../services/firebase";

import {
  Search,
  Archive,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  MapPin,
  Calendar,
  User,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

function AdminEncounterArchive() {
  const [encounters, setEncounters] = useState([]);
  const [selected, setSelected] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchArchive = async () => {
    try {
      setLoading(true);
      setError("");

      // Load all private encounter submissions.
      const encounterSnapshot = await getDocs(
        collection(db, "encounters")
      );

      const records = encounterSnapshot.docs.map(
        (document) => ({
          id: document.id,
          ...document.data(),
        })
      );

      // Load public member profiles for submitter usernames.
      const memberSnapshot = await getDocs(
        collection(db, "publicMembers")
      );

      const memberLookup = {};

      memberSnapshot.docs.forEach((document) => {
        memberLookup[document.id] = document.data();
      });

      const recordsWithSubmitters = records.map(
        (record) => {
          const member =
            memberLookup[record.submittedBy] || {};

          return {
            ...record,
            submitterUsername:
              member.username || "Unknown Member",
            submitterPhotoURL:
              member.photoURL || "",
          };
        }
      );

      // Sort newest submissions first.
      recordsWithSubmitters.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() ||
          new Date(a.createdAt || 0).getTime();

        const dateB = b.createdAt?.toMillis?.() ||
          new Date(b.createdAt || 0).getTime();

        return dateB - dateA;
      });

      setEncounters(recordsWithSubmitters);

      setSelected((current) => {
        if (!current) return null;

        return (
          recordsWithSubmitters.find(
            (record) => record.id === current.id
          ) || null
        );
      });
    } catch (err) {
      console.error("Encounter archive loading error:", err);

      setError(
        "Unable to load the encounter archive. Check your connection and administrative permissions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchive();
  }, []);

  const filteredEncounters = useMemo(() => {
    const term = search.trim().toLowerCase();

    return encounters.filter((encounter) => {
      const matchesStatus =
        statusFilter === "all" ||
        encounter.status === statusFilter;

      const searchableText = [
        encounter.title,
        encounter.category,
        encounter.location,
        encounter.description,
        encounter.id,
        encounter.submittedBy,
        encounter.submitterUsername,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !term || searchableText.includes(term);

      return matchesStatus && matchesSearch;
    });
  }, [encounters, search, statusFilter]);

  const formatDate = (value) => {
    if (!value) return "Not provided";

    let date;

    if (value?.toDate) {
      date = value.toDate();
    } else {
      date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) {
      return "Not provided";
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
          icon: <CheckCircle size={14} />,
          className: "approved",
        };

      case "rejected":
        return {
          label: "Rejected",
          icon: <XCircle size={14} />,
          className: "rejected",
        };

      case "pending":
        return {
          label: "Pending",
          icon: <Clock size={14} />,
          className: "pending",
        };

      default:
        return {
          label: status || "Unknown",
          icon: <FileText size={14} />,
          className: "unknown",
        };
    }
  };

  const totalCount = encounters.length;

  const pendingCount = encounters.filter(
    (item) => item.status === "pending"
  ).length;

  const approvedCount = encounters.filter(
    (item) => item.status === "approved"
  ).length;

  const rejectedCount = encounters.filter(
    (item) => item.status === "rejected"
  ).length;

  return (
    <div className="review-page encounter-archive-page">
      {/* PAGE HEADER */}

      <div className="review-heading">
        <div>
          <span className="eyebrow">
            ARCHIVE MANAGEMENT / RECORDS
          </span>

          <h2>Encounter Archive</h2>

          <p>
            Search and review all submitted encounter
            reports, including pending, approved, and
            rejected records.
          </p>
        </div>

        <button
          className="review-refresh"
          onClick={fetchArchive}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh Archive
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="review-alert error">
          {error}
        </div>
      )}

      {/* ARCHIVE COUNTS */}

      <div className="archive-summary">
        <div className="archive-summary-card">
          <Archive size={21} />

          <span>Total Records</span>

          <strong>
            {loading ? "—" : totalCount}
          </strong>
        </div>

        <div className="archive-summary-card">
          <Clock size={21} />

          <span>Pending</span>

          <strong>
            {loading ? "—" : pendingCount}
          </strong>
        </div>

        <div className="archive-summary-card">
          <CheckCircle size={21} />

          <span>Approved</span>

          <strong>
            {loading ? "—" : approvedCount}
          </strong>
        </div>

        <div className="archive-summary-card">
          <XCircle size={21} />

          <span>Rejected</span>

          <strong>
            {loading ? "—" : rejectedCount}
          </strong>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}

      <div className="archive-controls">
        <div className="review-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search title, category, location, member, or ID..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
          />
        </div>

        <select
          className="archive-status-filter"
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
          aria-label="Filter encounters by status"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* ARCHIVE WORKSPACE */}

      <div className="archive-workspace">
        <section className="review-list-panel archive-records-panel">
          <div className="review-panel-heading">
            <h3>Archived Records</h3>

            <span>
              {filteredEncounters.length} RESULTS
            </span>
          </div>

          {loading ? (
            <div className="review-empty">
              <RefreshCw size={24} />
              <p>Loading encounter archive...</p>
            </div>
          ) : filteredEncounters.length === 0 ? (
            <div className="review-empty">
              <Archive size={32} />

              <h3>No Records Found</h3>

              <p>
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <div className="review-list">
              {filteredEncounters.map((encounter) => {
                const status = getStatus(
                  encounter.status
                );

                return (
                  <button
                    type="button"
                    className={`review-list-item archive-record-item ${
                      selected?.id === encounter.id
                        ? "selected"
                        : ""
                    }`}
                    key={encounter.id}
                    onClick={() =>
                      setSelected(encounter)
                    }
                  >
                    <div className="review-item-top">
                      <span>
                        {encounter.category ||
                          "Unclassified"}
                      </span>

                      <span
                        className={`review-status-label ${status.className}`}
                      >
                        {status.icon}
                        {status.label}
                      </span>
                    </div>

                    <h4>
                      {encounter.title ||
                        "Untitled Encounter"}
                    </h4>

                    <div className="archive-record-member">
                      <User size={13} />
                      {encounter.submitterUsername}
                    </div>

                    <div className="review-item-bottom">
                      <span>
                        {formatDate(encounter.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* SELECTED RECORD DETAILS */}

        <section className="review-details-panel archive-details-panel">
          {!selected ? (
            <div className="review-details-empty">
              <Archive size={42} />

              <h3>Select a Record</h3>

              <p>
                Choose an encounter from the archive
                to view its submission details.
              </p>
            </div>
          ) : (
            <div className="review-details">
              <div className="review-details-header">
                <div>
                  <span className="eyebrow">
                    ARCHIVE RECORD
                  </span>

                  <h3>
                    {selected.title ||
                      "Untitled Encounter"}
                  </h3>
                </div>
              </div>

              <div className="archive-selected-status">
                {(() => {
                  const status = getStatus(
                    selected.status
                  );

                  return (
                    <span
                      className={`review-status-label ${status.className}`}
                    >
                      {status.icon}
                      {status.label}
                    </span>
                  );
                })()}
              </div>

              <div className="review-detail-meta">
                <div>
                  <FileText size={16} />
                  <span>
                    {selected.category ||
                      "Unclassified"}
                  </span>
                </div>

                <div>
                  <Calendar size={16} />
                  <span>
                    Submitted:{" "}
                    {formatDate(selected.createdAt)}
                  </span>
                </div>

                <div>
                  <Calendar size={16} />
                  <span>
                    Encounter date:{" "}
                    {formatDate(selected.date)}
                  </span>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>
                    {selected.location ||
                      "Location not provided"}
                  </span>
                </div>

                <div>
                  <User size={16} />
                  <span>
                    {selected.submitterUsername}
                  </span>
                </div>
              </div>

              <div className="archive-record-id">
                <span>RECORD ID</span>
                <p>{selected.id}</p>
              </div>

              <div className="archive-record-id">
                <span>SUBMITTER UID</span>
                <p>{selected.submittedBy || "Not provided"}</p>
              </div>

              <div className="review-report-section">
                <h4>ORIGINAL ENCOUNTER ACCOUNT</h4>

                <p className="review-description">
                  {selected.description ||
                    "No description provided."}
                </p>
              </div>

              <div className="review-report-section">
                <h4>FREQUENCY OF ACTIVITY</h4>

                <p>
                  {selected.frequency ||
                    "Not provided"}
                </p>
              </div>

              <div className="review-report-section">
                <h4>ADDITIONAL OBSERVATIONS</h4>

                <p>
                  {selected.observations ||
                    "No additional observations provided."}
                </p>
              </div>

              {/* ACTIONS */}

              <div className="archive-record-actions">
                {selected.status === "pending" && (
                  <Link
                    to="/admin/reviews"
                    className="review-back-button"
                  >
                    <ExternalLink size={15} />
                    Open Review Queue
                  </Link>
                )}

                {selected.status === "approved" && (
                  <Link
                    to={`/encounter/${selected.id}`}
                    className="review-back-button"
                  >
                    <ExternalLink size={15} />
                    View Public Record
                  </Link>
                )}
              </div>

              <p className="archive-readonly-note">
                This archive is read-only. The original
                submission is preserved and its status
                can only be changed through the Review
                Queue.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminEncounterArchive;
