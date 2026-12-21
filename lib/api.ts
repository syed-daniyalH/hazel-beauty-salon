const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000").replace(
  /\/$/,
  "",
);

const FALLBACK_ERROR = "We couldn't send your request just now. Please try again, or message Hazel on WhatsApp.";

export function apiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function messageForStatus(status: number, detail: unknown): string {
  if (status === 429) {
    return "You've sent a few requests in a short time. Please wait a minute and try again.";
  }
  if (status === 422) {
    return "Some details look incomplete. Please check the highlighted fields and try again.";
  }
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  return FALLBACK_ERROR;
}

export async function postJson<TResponse>(path: string, payload: unknown): Promise<TResponse> {
  let response: Response;

  try {
    response = await fetch(apiUrl(path), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(FALLBACK_ERROR);
  }

  if (!response.ok) {
    let detail: unknown;

    try {
      const data = (await response.json()) as { detail?: unknown; message?: unknown };
      detail = data.detail ?? data.message;
    } catch {
      // Ignore JSON parse errors and use the fallback message.
    }

    throw new Error(messageForStatus(response.status, detail));
  }

  return (await response.json()) as TResponse;
}
