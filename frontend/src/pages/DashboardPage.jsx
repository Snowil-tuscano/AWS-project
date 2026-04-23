import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const TRAVEL_TYPES = [
  { value: "beach", label: "Beach & Islands", emoji: "🏖" },
  { value: "adventure", label: "Adventure & Trekking", emoji: "🏔" },
  { value: "cultural", label: "Cultural & Heritage", emoji: "🏛" },
  { value: "nature", label: "Nature & Wildlife", emoji: "🌿" },
  { value: "urban", label: "Urban & City Life", emoji: "🏙" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [budget, setBudget] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!category) { setError("Please select a travel type"); return; }
    const params = new URLSearchParams();
    params.set("category", category);
    if (budget) params.set("budget", budget);
    if (location) params.set("location", location);
    navigate(`/results?${params.toString()}`);
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <h1 className="hero-title">
          Where to next, <span className="hero-name">{user?.name || "Traveler"}</span>?
        </h1>
        <p className="hero-subtitle">Tell us your preferences and we'll find the perfect destination.</p>
      </div>
      <div className="dashboard-content">
        <div className="search-card" id="search-card">
          <h2 className="search-title">Find Your Dream Destination</h2>
          {error && <div className="alert alert-error"><span className="alert-icon">⚠</span>{error}</div>}
          <form onSubmit={handleSubmit} className="search-form">
            <div className="form-group">
              <label className="form-label">Travel Type <span className="required">*</span></label>
              <div className="travel-type-grid">
                {TRAVEL_TYPES.map((type) => (
                  <button key={type.value} type="button"
                    className={`type-card ${category === type.value ? "active" : ""}`}
                    onClick={() => setCategory(type.value)} id={`type-${type.value}`}>
                    <span className="type-emoji">{type.emoji}</span>
                    <span className="type-label">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="budget-input" className="form-label">Maximum Budget (USD)</label>
              <div className="input-with-icon">
                <span className="input-icon">$</span>
                <input type="number" id="budget-input" className="form-input form-input-icon"
                  placeholder="e.g. 2000" min="0" step="100" value={budget}
                  onChange={(e) => setBudget(e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="location-input" className="form-label">Preferred Location</label>
              <div className="input-with-icon">
                <span className="input-icon">📍</span>
                <input type="text" id="location-input" className="form-input form-input-icon"
                  placeholder="e.g. Japan, Europe, any..." value={location}
                  onChange={(e) => setLocation(e.target.value)} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" id="get-recommendations-btn">
              🔍 Get Recommendations
            </button>
          </form>
        </div>
        <div className="stats-row">
          <div className="stat-card"><span className="stat-number">20+</span><span className="stat-label">Destinations</span></div>
          <div className="stat-card"><span className="stat-number">5</span><span className="stat-label">Categories</span></div>
          <div className="stat-card"><span className="stat-number">4.7</span><span className="stat-label">Avg Rating</span></div>
        </div>
      </div>
    </div>
  );
}
