const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080"
).replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    throw new Error(data?.message || `APIエラー (${response.status})`);
  }
  if (data === null) {
    throw new Error("APIから有効なJSON応答がありません。");
  }
  return data;
}

export function login(email, password) {
  return request("/api/login", {
    method: "POST",
    body: JSON.stringify({ email: email.trim(), password }),
  });
}

export function getRooms(userId) {
  return request(`/api/rooms?userId=${encodeURIComponent(userId)}`);
}

export function getMessages(roomId, userId) {
  return request(
    `/api/rooms/${encodeURIComponent(roomId)}/messages?userId=${encodeURIComponent(userId)}`
  );
}

export function postMessage(roomId, userId, content) {
  return request(`/api/rooms/${encodeURIComponent(roomId)}/messages`, {
    method: "POST",
    body: JSON.stringify({ userId, content }),
  });
}
