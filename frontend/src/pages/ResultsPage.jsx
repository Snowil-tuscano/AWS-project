import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getRecommendations } from "../services/api";
import DestinationCard from "../components/DestinationCard";
import Loader from "../components/Loader";

export default function ResultsPage() {
  const [searchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState({});

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      setError("");
      const params = {
        category: searchParams.get("category") || "",
        budget: searchParams.get("budget") || "",
        location: searchParams.get("location") || "",
      };
      setQuery(params);
      try {
        const data = await getRecommendations(params);
        setResults(data.recommendations || []);
      } catch (err) {
        setError(err.message || "Failed to fetch recommendations");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [searchParams]);

  return (
    <div className="results-page">
      <div className="results-header">
        <div className="results-header-content">
          <Link to="/dashboard" className="back-link" id="back-to-dashboard">
            ← Back to Dashboard
          </Link>
          <h1 className="results-title">Your Recommendations</h1>
          <div className="results-filters">
            {query.category && <span className="filter-tag">{query.category}</span>}
            {query.budget && <span className="filter-tag">Up to ${Number(query.budget).toLocaleString()}</span>}
            {query.location && <span className="filter-tag">📍 {query.location}</span>}
          </div>
        </div>
      </div>

      <div className="results-content">
        {loading && <Loader text="Finding perfect destinations..." />}

        {error && !loading && (
          <div className="empty-state">
            <span className="empty-icon">😕</span>
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <Link to="/dashboard" className="btn btn-primary">Try Again</Link>
          </div>
        )}

        {!loading && !error && results.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon">🗺</span>
            <h2>No destinations found</h2>
            <p>Try adjusting your budget or choosing a different travel type.</p>
            <Link to="/dashboard" className="btn btn-primary">Modify Search</Link>
          </div>
        )}

        {!loading && !error && results.length > 0 && (
          <>
            <p className="results-count">{results.length} destination{results.length !== 1 ? "s" : ""} found</p>
            <div className="results-grid" id="results-grid">
              {results.map((dest) => (
                <DestinationCard key={dest.destinationId} destination={dest} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
