
import { Link, NavLink } from "react-router-dom";
import { Archive, Search, Menu, LogOut, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout, loading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <div className="brand-icon">
          <Archive size={23} />
        </div>
        <div className="brand-text">
          <span>ANOMALY</span>
          <span>ARCHIVE</span>
        </div>
      </Link>

      <nav className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/browse">Browse Encounters</NavLink>
        <NavLink to="/submit">Submit Encounter</NavLink>
      </nav>

      <div className="nav-actions">
        <Link to="/browse" className="search-button">
          <Search size={17} />
        </Link>

        {!loading && (
          user ? (
            <>
              <Link to="/profile" className="login-button">
                <User size={15} />
                {user.displayName || "My Account"}
              </Link>

              <button
                className="register-button"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-button">
                Sign In
              </Link>

              <Link to="/register" className="register-button">
                Create Account
              </Link>
            </>
          )
        )}
      </div>

      <button className="mobile-menu" aria-label="Open menu">
        <Menu size={24} />
      </button>
    </header>
  );
}

export default Navbar;
