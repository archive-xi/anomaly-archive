import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { Link } from "react-router-dom";
import { MapPin, Map, AlertCircle } from "lucide-react";

import "leaflet/dist/leaflet.css";
import "./Admin.css";

import { db } from "../services/firebase";

function AdminEncounterMap() {
  const [encounters, setEncounters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadEncounters() {
      try {
        const snapshot = await getDocs(collection(db, "encounters"));

        const mappedEncounters = snapshot.docs
          .map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
          .filter(
            (encounter) =>
              typeof encounter.latitude === "number" &&
              typeof encounter.longitude === "number"
          );

        setEncounters(mappedEncounters);
      } catch (err) {
        console.error("Error loading encounter map:", err);
        setError("Unable to load encounter locations.");
      } finally {
        setLoading(false);
      }
    }

    loadEncounters();
  }, []);

  return (
    <div className="admin-page encounter-map-page">
      {/* PAGE HEADER */}
      <div className="encounter-map-heading">
        <div className="encounter-map-heading-content">
          <span className="encounter-map-eyebrow">
            RESEARCH & GEOGRAPHY
          </span>

          <h2>Encounter Map</h2>

          <p>
            Explore the geographic distribution of reported encounters
            across the archive.
          </p>
        </div>

        <div className="encounter-map-heading-icon">
          <Map size={25} />
        </div>
      </div>

      {/* MAP PANEL */}
      <section className="encounter-map-panel">
        <div className="encounter-map-panel-header">
          <div className="encounter-map-panel-title">
            <div className="encounter-map-panel-icon">
              <MapPin size={18} />
            </div>

            <div>
              <h3>Encounter Locations</h3>
              <p>Geographic overview of archived reports</p>
            </div>
          </div>

          <div className="encounter-map-count">
            <span className="encounter-map-count-dot" />
            {loading ? "Loading..." : `${encounters.length} locations`}
          </div>
        </div>

        {error ? (
          <div className="encounter-map-message error">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        ) : (
          <>
            <div className="encounter-map-container">
              <MapContainer
                center={[35.4676, -97.5164]}
                zoom={7}
                scrollWheelZoom={true}
                style={{ height: "100%", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {encounters.map((encounter) => (
                  <Marker
                    key={encounter.id}
                    position={[
                      encounter.latitude,
                      encounter.longitude,
                    ]}
                  >
                    <Popup>
                      <strong>
                        {encounter.title || "Untitled Encounter"}
                      </strong>
                      <br />
                      {encounter.location || "Location not provided"}
                      <br />
                      <Link to={`/encounter/${encounter.id}`}>
                        View Encounter
                      </Link>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>

            {!loading && encounters.length === 0 && (
              <div className="encounter-map-empty">
                <MapPin size={20} />

                <div>
                  <strong>No mapped encounters yet</strong>
                  <p>
                    Encounter records will appear here once geographic
                    coordinates are available.
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}

export default AdminEncounterMap;