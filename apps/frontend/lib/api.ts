const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "https://swades-support-server.onrender.com";

export type Ticket = {
  id: number;
  title: string;
  status: string;
  priority: string;
  category: string;
};

export type TicketDetail = {
  ticket: Ticket;
  messages: { id: number; role: "user" | "assistant" | "system"; content: string; created_at: string }[];
  traces: { id: number; agent: string; step: string; detail: string; created_at: string }[];
};

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function apiPatch<T>(path: string, body?: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}


export async function apiPost<T>(path: string, body?: any): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export function sseStream(ticketId: number, query: string, onEvent: (ev: any) => void) {
  const url = new URL(`${API_BASE}/tickets/${ticketId}/stream`);
  url.searchParams.set("q", query);

  const es = new EventSource(url.toString());

  function safeJsonParse(input: string) {
    try {
      return JSON.parse(input);
    } catch {
      return input;
    }
  }

  es.addEventListener("trace", (e: MessageEvent) => {
    onEvent({ type: "trace", data: safeJsonParse(e.data) });
  });

  es.addEventListener("final", (e: MessageEvent) => {
    onEvent({ type: "final", data: safeJsonParse(e.data) });
    es.close();
  });

  es.onerror = () => {
    onEvent({ type: "error" });
    es.close();
  };

  return () => es.close();
}
