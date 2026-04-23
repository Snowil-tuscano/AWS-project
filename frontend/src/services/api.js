import awsConfig from "../config/aws";
import { getToken } from "./auth";

/**
 * Generic authenticated API call helper.
 */
async function authFetch(path, options = {}) {
  const token = getToken();

  const res = await fetch(`${awsConfig.apiEndpoint}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data.data;
}

/**
 * Fetch travel recommendations based on user criteria.
 * @param {{ budget?: number, category: string, location?: string }} params
 */
export async function getRecommendations({ budget, category, location }) {
  const queryParts = [];
  if (category) queryParts.push(`category=${encodeURIComponent(category)}`);
  if (budget) queryParts.push(`budget=${encodeURIComponent(budget)}`);
  if (location) queryParts.push(`location=${encodeURIComponent(location)}`);

  const queryString = queryParts.length > 0 ? `?${queryParts.join("&")}` : "";

  return authFetch(`/recommendations${queryString}`, { method: "GET" });
}

/**
 * Save user travel preferences.
 * @param {{ budget?: number, interests?: string[], preferredDestinationType?: string }} prefs
 */
export async function savePreferences(prefs) {
  return authFetch("/preferences", {
    method: "POST",
    body: JSON.stringify(prefs),
  });
}
