
import { useState } from "react";
import {
  Settings,
  ShieldCheck,
  Database,
  Info,
  RotateCcw,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Admin.css";

function AdminSettings() {
  const { user, isAdmin } = useAuth();

  const [confirmRefresh, setConfirmRefresh] = useState(false);

  function refreshPortal() {
    window.location.reload();
  }

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-heading">
        <div>
          <span className="admin-settings-eyebrow">
            DIRECTOR PORTAL
          </span>
          <h2>Settings</h2>
          <p>
            Manage your administrative workspace and review
            portal information.
          </p>
        </div>

        <div className="admin-settings-heading-icon">
          <Settings size={25} />
        </div>
      </div>

      {/* ACCOUNT AND SECURITY */}
      <section className="admin-settings-section">
        <div className="admin-settings-section-heading">
          <ShieldCheck size={20} />
          <div>
            <h3>Account & Security</h3>
            <p>Current administrative account information.</p>
          </div>
        </div>

        <div className="admin-settings-list">
          <div className="admin-settings-row">
            <div>
              <strong>Account</strong>
              <span>{user?.displayName || "Director"}</span>
            </div>
          </div>

          <div className="admin-settings-row">
            <div>
              <strong>Email Address</strong>
              <span>{user?.email || "Unavailable"}</span>
            </div>
          </div>

          <div className="admin-settings-row">
            <div>
              <strong>Administrative Access</strong>
              <span>
                {isAdmin ? "Director access verified" : "Not verified"}
              </span>
            </div>

            <span
              className={`admin-settings-status ${
                isAdmin ? "active" : "inactive"
              }`}
            >
              {isAdmin ? "ACTIVE" : "INACTIVE"}
            </span>
          </div>

          <div className="admin-settings-row">
            <div>
              <strong>Email Verification</strong>
              <span>
                {user?.emailVerified ? "Verified" : "Not verified"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* PORTAL TOOLS */}
      <section className="admin-settings-section">
        <div className="admin-settings-section-heading">
          <Database size={20} />
          <div>
            <h3>Portal Tools</h3>
            <p>Refresh your current administrative workspace.</p>
          </div>
        </div>

        <div className="admin-settings-list">
          <div className="admin-settings-row">
            <div>
              <strong>Refresh Portal</strong>
              <span>
                Reload the portal and retrieve the latest data.
              </span>
            </div>

            <button
              className="admin-settings-button"
              onClick={() => setConfirmRefresh(true)}
            >
              <RotateCcw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="admin-settings-section">
        <div className="admin-settings-section-heading">
          <Info size={20} />
          <div>
            <h3>About Anomaly Archive</h3>
            <p>Portal information.</p>
          </div>
        </div>

        <div className="admin-settings-list">
          <div className="admin-settings-row">
            <div>
              <strong>Application</strong>
              <span>Anomaly Archive</span>
            </div>
          </div>

          <div className="admin-settings-row">
            <div>
              <strong>Workspace</strong>
              <span>Director Portal</span>
            </div>
          </div>

          <div className="admin-settings-row">
            <div>
              <strong>Version</strong>
              <span>Initial administrative release</span>
            </div>
          </div>
        </div>
      </section>

      {confirmRefresh && (
        <div className="admin-settings-modal-backdrop">
          <div className="admin-settings-modal">
            <h3>Refresh Director Portal?</h3>
            <p>
              The current page will reload. Any unsaved work on
              this page may be lost.
            </p>

            <div className="admin-settings-modal-actions">
              <button
                className="admin-settings-button secondary"
                onClick={() => setConfirmRefresh(false)}
              >
                Cancel
              </button>

              <button
                className="admin-settings-button primary"
                onClick={refreshPortal}
              >
                Refresh Portal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminSettings;
