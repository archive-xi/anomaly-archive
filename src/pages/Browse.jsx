import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Calendar,
  ArrowUpDown,
  FileText,
  ChevronRight,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../services/firebase";

import demoEncounters from "../data/encounters";

const categories = [
  "All Categories",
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

function formatSubmissionDate(timestamp) {
  if (!timestamp) return "Unavailable";

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp);

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function Browse() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [sort, setSort] = useState("newest");

  const [liveEncounters, setLiveEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadApprovedEncounters() {
      try {
        setLoading(true);
        setError("");

        const approvedQuery = query(
          collection(db, "publicEncounters"),
          where("status", "==", "approved")
        );

        const snapshot = await getDocs(approvedQuery);

        const records = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
          tags: [],
          source: "firestore",
        }));

        setLiveEncounters(records);
      } catch (error) {
        console.error("Unable to load public encounters:", error);
        setError(
          "The archive could not retrieve live records. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadApprovedEncounters();
  }, []);

  const allEncounters = useMemo(() => {
    const demos = demoEncounters.map((encounter) => ({
      ...encounter,
      source: "demo",
    }));

    return [...liveEncounters, ...demos];
  }, [liveEncounters]);

  const filteredEncounters = useMemo(() => {
    const queryText = search.toLowerCase().trim();

    return allEncounters
      .filter((encounter) => {
        const searchableText = [
          encounter.id,
          encounter.title,
          encounter.category,
          encounter.location,
          encounter.description,
          ...(encounter.tags || []),
        ]
          .join(" ")
          .toLowerCase();

        const matchesSearch = searchableText.includes(queryText);

        const matchesCategory =
          category === "All Categories" ||
          encounter.category === category;

        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => {
        const dateA = new Date(a.date || 0);
        const dateB = new Date(b.date || 0);

        return sort === "newest"
          ? dateB - dateA
          : dateA - dateB;
      });
  }, [allEncounters, search, category, sort]);

  return (
    <div className="browse-page">
      <section className="browse-header">
        <div className="classification">
          <span className="status-dot"></span>
          ARCHIVE SYSTEM // PUBLIC ACCESS
        </div>

        <span className="eyebrow">THE COLLECTION</span>
        <h1>Encounter Archive</h1>

        <p>
          Browse documented accounts of paranormal encounters,
          unusual sightings, and unexplained phenomena.
        </p>
      </section>

      <section className="browse-content">
        <div className="archive-toolbar">
          <div className="archive-count">
            <FileText size={18} />
            <span>
              <strong>{filteredEncounters.length}</strong> Records Found
            </span>
          </div>

          <div className="sort-control">
            <ArrowUpDown size={16} />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort encounters"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        <div className="archive-search">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search encounter titles, descriptions, locations, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              className="clear-search"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="category-heading">
          <SlidersHorizontal size={16} />
          <span>FILTER BY CLASSIFICATION</span>
        </div>

        <div className="category-filters">
          {categories.map((item) => (
            <button
              key={item}
              className={
                category === item
                  ? "category-button selected"
                  : "category-button"
              }
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading && (
          <div className="no-results">
            <p>Retrieving approved archive records...</p>
          </div>
        )}

        {error && (
          <div className="no-results">
            <p>{error}</p>
          </div>
        )}

        {!loading && (
          <div className="encounter-list">
            {filteredEncounters.length > 0 ? (
              filteredEncounters.map((encounter) => (
                <article className="encounter-card" key={`${encounter.source}-${encounter.id}`}>
                  <div className="encounter-card-top">
                    <span className="encounter-id">
                      {encounter.source === "demo"
                        ? encounter.id
                        : `LIVE RECORD • ${encounter.id}`}
                    </span>

                    <span className="encounter-status">
                      {encounter.source === "demo"
                        ? "DEMO RECORD"
                        : "APPROVED"}
                    </span>
                  </div>

                  <div className="encounter-card-body">
                    <div className="encounter-category">
                      {encounter.category}
                    </div>

                    <h2>{encounter.title}</h2>

                    <p className="encounter-description">
                      {encounter.description}
                    </p>

                    {encounter.tags?.length > 0 && (
                      <div className="encounter-tags">
                        {encounter.tags.map((tag) => (
                          <span key={tag}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="encounter-card-bottom">
                    <div className="encounter-metadata">
                      <span>
                        <MapPin size={14} />
                        {encounter.location || "Location unavailable"}
                      </span>

                      <span>
                        <Calendar size={14} />
                        Encounter:{" "}
                        {encounter.date
                          ? new Date(
                              `${encounter.date}T12:00:00`
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Date unavailable"}
                      </span>

                      {encounter.source === "firestore" && (
                        <span>
                          <FileText size={14} />
                          Submitted: {formatSubmissionDate(encounter.createdAt)}
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/encounter/${encounter.id}`}
                      className="view-record"
                    >
                      View Record <ChevronRight size={16} />
                    </Link>
                  </div>
                </article>
              ))
            ) : (
              <div className="no-results">
                <Search size={35} />
                <h2>No Records Found</h2>
                <p>
                  No encounters match your search.
                  Try different keywords or classifications.
                </p>

                <button
                  className="secondary-button"
                  onClick={() => {
                    setSearch("");
                    setCategory("All Categories");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Browse;