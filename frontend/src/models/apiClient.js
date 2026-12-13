export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export async function readApiResponse(response, fallbackMessage = "Request failed") {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.message || data.error || `${fallbackMessage} (HTTP ${response.status}).`
    );
  }
  return data;
}
