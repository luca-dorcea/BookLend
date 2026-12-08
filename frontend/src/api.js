export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

let onUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== "/auth/me") onUnauthorized();
    const error = new Error(body.error || `Eroare server: ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.status === 204 ? null : res.json();
}

export function login(email, password, code) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, parola: password, cod: code }),
  });
}

export function logout() {
  return request("/auth/logout", { method: "POST" });
}

export function register(name, email, password) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ nume: name, email, parola: password }),
  });
}

export function fetchMe() {
  return request("/auth/me");
}

export function setupMfa() {
  return request("/auth/2fa/setup", { method: "POST" });
}

export function enableMfa(code) {
  return request("/auth/2fa/enable", { method: "POST", body: JSON.stringify({ cod: code }) });
}

export function disableMfa(code) {
  return request("/auth/2fa/disable", { method: "POST", body: JSON.stringify({ cod: code }) });
}

export function fetchBooks() {
  return request("/books");
}

export function fetchBook(id) {
  return request(`/books/${id}`);
}

export function createBook(book) {
  return request("/books", { method: "POST", body: JSON.stringify(book) });
}

export function updateBook(id, changes) {
  return request(`/books/${id}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteBook(id) {
  return request(`/books/${id}`, { method: "DELETE" });
}

export function fetchCategories() {
  return request("/categories");
}

export function fetchLibrary() {
  return request("/library");
}

export function fetchReaders() {
  return request("/readers");
}
