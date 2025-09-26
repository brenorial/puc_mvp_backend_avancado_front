// src/lib/api.ts
const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status?: number;
}

type RequestOptions = Omit<RequestInit, 'body' | 'headers' | 'method'> & {
  method?: string;
  headers?: HeadersInit;
  body?: unknown;
};

class ApiClient {
  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem("access_token");
    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return headers;
  }

  private buildUrl(endpoint: string) {
    return endpoint.startsWith("http")
      ? endpoint
      : `${BASE_URL}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  }

  private async safeParse(res: Response) {
    // Sem corpo por definição
    if (res.status === 204 || res.status === 205 || res.status === 304) return undefined;

    const ct = res.headers.get("content-type") || "";
    const text = await res.text(); // lê uma vez só
    if (!text) return undefined;

    if (ct.includes("application/json")) {
      try { return JSON.parse(text); } catch { return undefined; }
    }
    return text; // retorno não-JSON
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endpoint);
      const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

      // Base headers + Authorization
      const baseHeaders = this.getAuthHeaders();

      // Só define Content-Type JSON se houver body e NÃO for FormData
      const contentTypeHeader = !isFormData && options.body ? { "Content-Type": "application/json" } : {};

      // Mescla headers sem perder Authorization
      const headers = {
        ...baseHeaders,
        ...contentTypeHeader,
        ...(options.headers || {}),
      } as HeadersInit;

      // Stringify body se for objeto e não for string/FormData
      let body: BodyInit | undefined;
      const originalBody = options.body;
      if (originalBody && !isFormData && typeof originalBody !== "string") {
        body = JSON.stringify(originalBody);
      }
      if (typeof originalBody === "string" || isFormData) {
        body = originalBody as BodyInit;
      }

      const response = await fetch(url, {
        method: options.method || "GET",
        headers,
        body,
      });

      const parsed: unknown = await this.safeParse(response);

      if (!response.ok) {
        const hasDetail = typeof parsed === 'object' && parsed !== null && 'detail' in (parsed as Record<string, unknown>);
        const detail =
          (hasDetail ? String((parsed as Record<string, unknown>).detail) : null) ||
          (typeof parsed === "string" ? parsed : null) ||
          `HTTP ${response.status}`;
        return { data: undefined as unknown as T, error: String(detail), status: response.status };
      }

      return { data: parsed as T, status: response.status };
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      return { error: error instanceof Error ? error.message : "Unknown error" };
    }
  }

  // -------- Auth --------
  async register(userData: { email: string; name: string; password: string; is_admin?: boolean; }) {
    return this.request("/auth/register", { method: "POST", body: userData });
  }

  async login(email: string, password: string) {
    const formData = new FormData();
    formData.append("username", email);
    formData.append("password", password);
    // Não precisa mexer em headers; o browser define o boundary do multipart
    return this.request<{ access_token: string; token_type: string }>("/auth/login", {
      method: "POST",
      body: formData,
    });
  }

  // -------- Orders --------
  async createOrder(items: Array<{ id: number; title: string; price: number; qty: number; }>) {
    return this.request("/orders", { method: "POST", body: { items } });
  }

  async getOrders(params?: { limit?: number; offset?: number; status_eq?: string; sort?: string; }) {
    const qs = new URLSearchParams();
    if (params?.limit != null) qs.set("limit", String(params.limit));
    if (params?.offset != null) qs.set("offset", String(params.offset));
    if (params?.status_eq) qs.set("status_eq", params.status_eq);
    if (params?.sort) qs.set("sort", params.sort);
    return this.request(`/orders${qs.toString() ? `?${qs.toString()}` : ""}`);
  }

  async updateOrder(orderId: number, status: string) {
    return this.request(`/orders/${orderId}`, { method: "PUT", body: { status } });
  }

  async deleteOrder(orderId: number) {
    return this.request<void>(`/orders/${orderId}`, { method: "DELETE" });
  }

  // -------- Health --------
  async healthCheck() {
    return this.request("/health");
  }
}

export const apiClient = new ApiClient();
export default apiClient;
