import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar" id="main-navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-icon">✈</span>
        <span className="navbar-title">TravelSmart</span>
      </Link>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <span className="navbar-greeting">
              Hello, <strong>{user?.name || "Traveler"}</strong>
            </span>
            <Link to="/dashboard" className="navbar-link">
              Dashboard
            </Link>
            <button
              className="btn btn-ghost"
              onClick={handleLogout}
              id="logout-btn"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="navbar-link">
              Login
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Sign Up
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
