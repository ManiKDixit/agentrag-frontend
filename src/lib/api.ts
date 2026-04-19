const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token);
    }
  }

  getToken(): string | null {
    if (this.token) return this.token;
    if (typeof window !== "undefined") {
      return localStorage.getItem("auth_token");
    }
    return null;
  }

  clearToken() {
    this.token = null;
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("refresh_token");
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      throw new Error("401: Session expired. Please login again.");
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw new Error(error.detail || `API error: ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async signup(email: string, password: string) {
    return this.request<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  async login(email: string, password: string) {
    return this.request<{
      access_token: string;
      refresh_token: string;
      user_id: string;
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  // Knowledge Base
  async uploadDocument(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const token = this.getToken();
    const headers: Record<string, string> = {};
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}/api/knowledge/upload`, {
      method: "POST",
      headers,
      body: formData,
    });

    if (response.status === 401) {
      throw new Error("401: Session expired");
    }
    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.detail || "Upload failed");
    }
    return response.json();
  }

  async listDocuments() {
    return this.request<any[]>("/api/knowledge/documents");
  }

  async deleteDocument(id: string) {
    return this.request(`/api/knowledge/documents/${id}`, {
      method: "DELETE",
    });
  }

  // Chat
  async chat(message: string, conversationId?: string) {
    return this.request<{ conversation_id: string; response: string }>(
      "/api/agents/chat",
      {
        method: "POST",
        body: JSON.stringify({
          message,
          conversation_id: conversationId,
        }),
      }
    );
  }

  // Conversations
  async listConversations() {
    return this.request<any[]>("/api/agents/conversations");
  }

  // ML Pipeline
  async generateDataset(maxChunks: number = 10, pairsPerChunk: number = 2) {
    return this.request<{
      total_examples: number;
      train_size: number;
      val_size: number;
      test_size: number;
      sample: { question: string; answer: string };
    }>("/api/ml/generate-dataset", {
      method: "POST",
      body: JSON.stringify({
        max_chunks: maxChunks,
        pairs_per_chunk: pairsPerChunk,
      }),
    });
  }

  // async evaluateRAG() {
  //   return this.request<{
  //     num_examples: number;
  //     avg_faithfulness: number;
  //     avg_correctness: number;
  //     results: Array<{
  //       question: string;
  //       faithfulness: number;
  //       correctness: number;
  //     }>;
  //   }>("/api/ml/evaluate", {
  //     method: "POST",
  //   });
  // }

  async evaluateRAG() {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    // Longer timeout for evaluation (3 minutes)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 180000);

    try {
      const response = await fetch(`${API_BASE}/api/ml/evaluate`, {
        method: "POST",
        headers,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || `API error: ${response.status}`);
      }
      return response.json();
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (err.name === "AbortError") {
        throw new Error("Evaluation timed out. Try with fewer documents.");
      }
      throw err;
    }
  }
}

export const api = new ApiClient();
