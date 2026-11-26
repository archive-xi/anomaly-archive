import { NavLink, Navigate, Outlet, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  FileText,
  Archive,
  Map,
  Users,
  Settings,
  Shield,
  LogOut,
  LockKeyhole,
  ArrowLeft,
} from "lucide-react";

import "./Admin.css";

function AdminLayout() {
  const { user, isAdmin, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="admin-loading">
        Verifying administrative credentials...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/profile" replace />;
  }

  const navigation = [
    {
      title: "OVERVIEW",
      items: [
        {
          name: "Dashboard",
          path: "/admin",
          icon: LayoutDashboard,
          available: true,
        },
      ],
    },
    {
      title: "ARCHIVE MANAGEMENT",
      items: [
        {
          name: "Review Queue",
          path: "/admin/reviews",
          icon: FileText,
          available: true,
        },
        {
          name: "Encounter Archive",
          path: "/admin/archive",
          icon: Archive,
          available: true,
        },
      ],
    },
    {
      title: "RESEARCH",
      items: [
        {
          name: "Encounter Map",
          path: "/admin/map",
          icon: Map,
          available: true,
        },
        {
          name: "Research Files",
          icon: FileText,
          available: false,
        },
      ],
    },
    {
      title: "ADMINISTRATION",
      items: [
        {
          name: "Members",
          path: "/admin/members",
          icon: Users,
          available: true,
        },
        {
          name: "Settings",
          path: "/admin/settings",
          icon: Settings,
          available: true,
        },
      ],
    },
  ];

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Shield size={25} />
          </div>

          <div>
            <h2>ANOMALY</h2>
            <span>ARCHIVE</span>
          </div>
        </div>

        <div className="admin-sidebar-label">
          DIRECTOR PORTAL
        </div>

        <div className="admin-director-info">
          <div className="admin-director-avatar">
            <LockKeyhole size={19} />
          </div>

          <div>
            <strong>Director</strong>
            <span>{user.displayName || "Administrator"}</span>
          </div>
        </div>

        <nav className="admin-navigation">
          {navigation.map((section) => (
            <div
              className="admin-nav-section"
              key={section.title}
            >
              <span className="admin-nav-heading">
                {section.title}
              </span>

              {section.items.map((item) => {
                const Icon = item.icon;

                return item.available ? (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === "/admin"}
                    className={({ isActive }) =>
                      `admin-nav-link ${
                        isActive ? "active" : ""
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </NavLink>
                ) : (
                  <div
                    key={item.name}
                    className="admin-nav-link disabled"
                    title="Coming soon"
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                    <small>SOON</small>
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-security-label">
            <LockKeyhole size={14} />
            SECURE ADMINISTRATIVE SESSION
          </div>

          {/* EXIT DIRECTOR PORTAL */}
          <Link
            to="/"
            className="admin-exit-portal"
          >
            <ArrowLeft size={17} />
            <span>Exit Director Portal</span>
          </Link>

          {/* SIGN OUT */}
          <button
            className="admin-logout"
            onClick={logout}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>ANOMALY ARCHIVE</span>
            <h1>Director Workspace</h1>
          </div>

          <div className="admin-topbar-status">
            <span className="admin-status-dot" />
            ADMINISTRATOR ACCESS
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>

        <footer className="admin-footer">
          ANOMALY ARCHIVE // DIRECTOR PORTAL
          <span>AUTHORIZED PERSONNEL ONLY</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminLayout;