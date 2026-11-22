// One place that talks to the backend. Pages never call fetch directly.
const BASE = "/api";
const TOKEN_KEY = "lifesystem_token";

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* storage blocked: the user just has to log in again */ }
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// FastAPI errors: {detail: "text"} or {detail: [{msg, loc}, ...]} for 422.
function errorMessage(body, status) {
  if (!body || body.detail === undefined) return `Request failed (${status})`;
  if (typeof body.detail === "string") return body.detail;
  if (Array.isArray(body.detail)) {
    return body.detail
      .map((d) => `${(d.loc || []).slice(1).join(".")}: ${d.msg}`)
      .join("; ");
  }
  return `Request failed (${status})`;
}

async function request(path, { method = "GET", json, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let body;
  if (json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(json);
  } else if (form) {
    body = new URLSearchParams(form); // login expects form data, not JSON
  }

  let res;
  try {
    res = await fetch(BASE + path, { method, headers, body });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is the backend running on port 8000?");
  }

  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) throw new ApiError(res.status, errorMessage(data, res.status));
  return data;
}

export const api = {
  register: (username, email, password) =>
    request("/auth/register", { method: "POST", json: { username, email, password } }),
  login: (username, password) =>
    request("/auth/login", { method: "POST", form: { username, password } }),
  me: () => request("/auth/me"),

  getProfile: () => request("/profile/"),
  saveProfile: (profile) => request("/profile/", { method: "POST", json: profile }),

  questions: () => request("/assessment/questions"),
  submitAssessment: (answers) =>
    request("/assessment/submit", { method: "POST", json: { answers } }),
  results: () => request("/assessment/results"),

  status: () => request("/status/"),
  guidance: () => request("/guidance/today"),
};
