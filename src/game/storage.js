import { makeInitialStore } from "./initialState.js";

const localFallbackKey = "petTownMultiPlayerFallbackV1";

export async function loadStore() {
  try {
    const response = await fetch("/api/store", { cache: "no-store" });
    if (response.ok) {
      const payload = await response.json();
      if (isValidStore(payload.data)) return payload.data;
    }
  } catch {
    // Fall back to local cache when the API is temporarily unavailable.
  }
  try {
    const saved = JSON.parse(localStorage.getItem(localFallbackKey));
    if (isValidStore(saved)) return saved;
  } catch {
    // Ignore invalid local data.
  }
  return makeInitialStore();
}

export async function saveStore(store) {
  localStorage.setItem(localFallbackKey, JSON.stringify(store));
  const response = await fetch("/api/store", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: store })
  });
  if (!response.ok) throw new Error("Failed to save store");
}

function isValidStore(store) {
  return Boolean(store?.activePlayerId && store.players && Object.keys(store.players).length > 0);
}
