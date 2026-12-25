const API = (import.meta.env.VITE_API_URL || "https://questions-from-the-slides.onrender.com/api/v1").replace(/\/+$/, "");
const KEY = "tiyaqe-admin-session";

export class ApiFail extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

function send(path, options, token) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(`${API}${path}`, { ...options, headers });
}

let refreshing = null;

function refreshTokens() {
  if (!refreshing) {
    const session = getSession();
    refreshing = fetch(`${API}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: session?.refreshToken }),
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error("expired");
        saveSession({ accessToken: json.data.accessToken, refreshToken: json.data.refreshToken });
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
}

async function request(path, options = {}, asBlob = false) {
  let res;
  try {
    res = await send(path, options, getSession()?.accessToken);
  } catch {
    throw new ApiFail("Cannot reach the server. Check your connection and the API address.", 0);
  }

  // access tokens are short-lived: renew once, then retry
  if (res.status === 401 && getSession()?.refreshToken && !path.startsWith("/auth/")) {
    try {
      await refreshTokens();
      res = await send(path, options, getSession()?.accessToken);
    } catch {
      clearSession();
      window.dispatchEvent(new Event("admin-logout"));
      throw new ApiFail("Your session expired. Please sign in again.", 401);
    }
  }

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new ApiFail(json.message || `Request failed (${res.status})`, res.status);
  }
  return asBlob ? res.blob() : (await res.json()).data;
}

const query = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
  const s = new URLSearchParams(clean).toString();
  return s ? `?${s}` : "";
};

export const api = {
  async login(email, password) {
    const data = await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    saveSession({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    try {
      return await request("/admin/me");
    } catch (err) {
      clearSession();
      if (err.status === 403) throw new ApiFail("This account is not an admin.", 403);
      throw err;
    }
  },
  logout() {
    clearSession();
  },
  me: () => request("/admin/me"),
  stats: () => request("/admin/stats"),
  payments: (params) => request(`/admin/payments${query(params)}`),
  review: (id) => request(`/admin/payments/${id}/review`, { method: "POST" }),
  screenshot: (id) => request(`/admin/payments/${id}/screenshot`, {}, true),
  users: (params) => request(`/admin/users${query(params)}`),
  blockUser: (id, reason) => request(`/admin/users/${id}/block`, { method: "POST", body: JSON.stringify({ reason }) }),
  unblockUser: (id) => request(`/admin/users/${id}/unblock`, { method: "POST" }),
};
