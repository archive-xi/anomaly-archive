
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { db } from "../services/firebase";
import { collection, getDocs } from "firebase/firestore";

import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Activity,
  RefreshCw,
  Users,
  Globe,
  BarChart3,
} from "lucide-react";

function AdminDashboard() {
  const [encounters, setEncounters] = useState([]);
  const [publicEncounters, setPublicEncounters] = useState([]);
  const [memberCount, setMemberCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [encounterSnapshot, publicSnapshot, userSnapshot] =
        await Promise.all([
          getDocs(collection(db, "encounters")),
          getDocs(collection(db, "publicEncounters")),
          getDocs(collection(db, "users")),
        ]);

      const records = encounterSnapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      records.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;
        return dateB - dateA;
      });

      setEncounters(records);
      setPublicEncounters(
        publicSnapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }))
      );
      setMemberCount(userSnapshot.size);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError("Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const pending = encounters.filter(
    (item) => item.status === "pending"
  ).length;

  const approved = encounters.filter(
    (item) => item.status === "approved"
  ).length;

  const rejected = encounters.filter(
    (item) => item.status === "rejected"
  ).length;

  const statistics = [
    {
      title: "TOTAL SUBMISSIONS",
      value: encounters.length,
      icon: FileText,
      color: "red",
    },
    {
      title: "PENDING REVIEW",
      value: pending,
      icon: Clock,
      color: "yellow",
    },
    {
      title: "APPROVED",
      value: approved,
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "REJECTED",
      value: rejected,
      icon: XCircle,
      color: "gray",
    },
    {
      title: "REGISTERED MEMBERS",
      value: memberCount,
      icon: Users,
      color: "blue",
    },
    {
      title: "PUBLIC RECORDS",
      value: publicEncounters.length,
      icon: Globe,
      color: "purple",
    },
  ];

  const classifications = useMemo(() => {
    const counts = {};

    publicEncounters.forEach((item) => {
      const category = item.category || "Unclassified";
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [publicEncounters]);

  const maxCategoryCount = Math.max(
    1,
    ...classifications.map((item) => item.count)
  );

  const activity = useMemo(() => {
    const months = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth();

      const count = encounters.filter((item) => {
        if (!item.createdAt?.toDate) return false;

        const submitted = item.createdAt.toDate();

        return (
          submitted.getFullYear() === year &&
          submitted.getMonth() === month
        );
      }).length;

      months.push({
        label: date.toLocaleDateString("en-US", {
          month: "short",
        }),
        count,
      });
    }

    return months;
  }, [encounters]);

  const maxActivity = Math.max(
    1,
    ...activity.map((item) => item.count)
  );

  const formatDate = (timestamp) => {
    if (!timestamp?.toDate) return "Date unavailable";

    return timestamp.toDate().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    if (status === "approved") return "approved";
    if (status === "rejected") return "rejected";
    return "pending";
  };

  return (
    <div className="dashboard-page">

      {/* PAGE HEADING */}

      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">
            ADMINISTRATIVE OVERVIEW
          </span>

          <h2>Director Dashboard</h2>

          <p>
            Monitor archive activity, submissions, and community growth.
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}

      {/* STATISTICS */}

      <div className="dashboard-stats">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="dashboard-stat-card" key={stat.title}>
              <div className={`dashboard-stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div className="dashboard-stat-info">
                <span>{stat.title}</span>
                <strong>{loading ? "—" : stat.value}</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* ANALYTICS */}

      <div className="dashboard-analytics">

        {/* SUBMISSION ACTIVITY */}

        <section className="dashboard-section dashboard-chart-section">
          <div className="dashboard-section-heading">
            <div>
              <h3>Submission Activity</h3>
              <p>Reports received over the last six months.</p>
            </div>

            <Activity size={21} />
          </div>

          {loading ? (
            <div className="dashboard-empty">
              Loading activity...
            </div>
          ) : (
            <div className="dashboard-bar-chart">
              {activity.map((item) => (
                <div className="dashboard-bar-column" key={item.label}>
                  <strong>{item.count}</strong>

                  <div className="dashboard-bar-track">
                    <div
                      className="dashboard-bar-fill"
                      style={{
                        height: `${(item.count / maxActivity) * 100}%`,
                      }}
                    />
                  </div>

                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* CLASSIFICATIONS */}

        <section className="dashboard-section dashboard-chart-section">
          <div className="dashboard-section-heading">
            <div>
              <h3>Archive Classifications</h3>
              <p>Distribution of published encounters.</p>
            </div>

            <BarChart3 size={21} />
          </div>

          {loading ? (
            <div className="dashboard-empty">
              Loading classifications...
            </div>
          ) : classifications.length === 0 ? (
            <div className="dashboard-empty">
              No published encounters yet.
            </div>
          ) : (
            <div className="dashboard-category-chart">
              {classifications.map((item) => (
                <div className="dashboard-category-row" key={item.name}>
                  <div className="dashboard-category-label">
                    <span>{item.name}</span>
                    <strong>{item.count}</strong>
                  </div>

                  <div className="dashboard-category-track">
                    <div
                      className="dashboard-category-fill"
                      style={{
                        width: `${(item.count / maxCategoryCount) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>

      {/* RECENT SUBMISSIONS */}

      <div className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <h3>Recent Submissions</h3>
            <p>Latest encounter reports received by the archive.</p>
          </div>

          <Activity size={21} />
        </div>

        {loading ? (
          <div className="dashboard-empty">
            Loading archive records...
          </div>
        ) : error ? (
          <div className="dashboard-empty">
            Dashboard records could not be loaded.
          </div>
        ) : encounters.length === 0 ? (
          <div className="dashboard-empty">
            No encounters have been submitted yet.
          </div>
        ) : (
          <div className="dashboard-table-wrapper">
            <table className="dashboard-table">
              <thead>
                <tr>
                  <th>ENCOUNTER</th>
                  <th>CLASSIFICATION</th>
                  <th>SUBMITTED</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {encounters.slice(0, 5).map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                    </td>

                    <td>{item.category}</td>

                    <td>{formatDate(item.createdAt)}</td>

                    <td>
                      <span
                        className={`dashboard-status ${getStatusClass(item.status)}`}
                      >
                        {item.status || "Unknown"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="dashboard-section-footer">
          <span>Showing the five most recent records</span>

          <span className="dashboard-record-count">
            {loading ? "—" : encounters.length} RECORDS
          </span>
        </div>
      </div>

      {/* REVIEW QUEUE */}

      <div className="dashboard-review-card">
        <div className="dashboard-review-icon">
          <Clock size={25} />
        </div>

        <div>
          <span>REQUIRES ATTENTION</span>
          <h3>
            {loading ? "—" : pending} submissions awaiting review
          </h3>
          <p>
            Review incoming reports before they enter the public archive.
          </p>
        </div>

        <Link to="/admin/reviews">
          Review Queue
          <ArrowRight size={17} />
        </Link>
      </div>

    </div>
  );
}

export default AdminDashboard;
