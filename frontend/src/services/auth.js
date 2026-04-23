import awsConfig from "../config/aws";

const TOKEN_KEYS = {
  idToken: "travel_id_token",
  accessToken: "travel_access_token",
  refreshToken: "travel_refresh_token",
  user: "travel_user",
};

/**
 * Register a new user via the backend signup endpoint.
 */
export async function signup(email, password, name) {
  const res = await fetch(`${awsConfig.apiEndpoint}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Signup failed");
  }

  return data.data;
}

/**
 * Authenticate a user and store tokens locally.
 */
export async function login(email, password) {
  const res = await fetch(`${awsConfig.apiEndpoint}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Login failed");
  }

  const { idToken, accessToken, refreshToken } = data.data;

  // Store tokens
  localStorage.setItem(TOKEN_KEYS.idToken, idToken);
  localStorage.setItem(TOKEN_KEYS.accessToken, accessToken);
  localStorage.setItem(TOKEN_KEYS.refreshToken, refreshToken);

  // Decode basic user info from the ID token payload
  const payload = JSON.parse(atob(idToken.split(".")[1]));
  const user = {
    userId: payload.sub,
    email: payload.email,
    name: payload.name || payload.email,
  };
  localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(user));

  return { user, idToken, accessToken };
}

/**
 * Clear all stored auth data.
 */
export function logout() {
  Object.values(TOKEN_KEYS).forEach((key) => localStorage.removeItem(key));
}

/**
 * Get the current ID token (used for API authorization).
 */
export function getToken() {
  return localStorage.getItem(TOKEN_KEYS.idToken);
}

/**
 * Get stored user object.
 */
export function getStoredUser() {
  const raw = localStorage.getItem(TOKEN_KEYS.user);
  return raw ? JSON.parse(raw) : null;
}

/**
 * Check if the user has a valid (non-expired) session.
 */
export function isAuthenticated() {
  const token = getToken();
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const expiry = payload.exp * 1000; // Convert to ms
    return Date.now() < expiry;
  } catch {
    return false;
  }
}
