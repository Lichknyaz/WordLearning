// API клиент для взаимодействия с backend

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Получить токен из localStorage
const getToken = (): string | null => {
  return localStorage.getItem("auth_token");
};

// Установить токен
export const setToken = (token: string): void => {
  localStorage.setItem("auth_token", token);
};

// Удалить токен
export const removeToken = (): void => {
  localStorage.removeItem("auth_token");
};

// Базовый запрос с авторизацией
const fetchWithAuth = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> => {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !endpoint.includes("/api/auth/")) {
    removeToken();
  }

  return response;
};

// API методы

export interface User {
  id: string;
  username: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Авторизация
export const api = {
  // Регистрация
  register: async (
    username: string,
    password: string
  ): Promise<AuthResponse> => {
    const response = await fetchWithAuth("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Registration failed");
    }

    return response.json();
  },

  // Вход
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response = await fetchWithAuth("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Login failed");
    }

    return response.json();
  },

  // Проверка токена
  verifyToken: async (): Promise<{ valid: boolean; user?: User }> => {
    const token = getToken();
    if (!token) {
      return { valid: false };
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/verify`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        removeToken();
        return { valid: false };
      }

      return response.json();
    } catch (error) {
      removeToken();
      return { valid: false };
    }
  },

  // Группы
  getGroups: async () => {
    const response = await fetchWithAuth("/api/groups");
    if (!response.ok) {
      throw new Error("Failed to fetch groups");
    }
    return response.json();
  },

  getGroup: async (groupId: string) => {
    const response = await fetchWithAuth(`/api/groups/${groupId}`);
    if (!response.ok) {
      throw new Error("Failed to fetch group");
    }
    return response.json();
  },

  createGroup: async (name: string) => {
    const response = await fetchWithAuth("/api/groups", {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create group");
    }
    return response.json();
  },

  updateGroup: async (groupId: string, name: string) => {
    const response = await fetchWithAuth(`/api/groups/${groupId}`, {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    if (!response.ok) {
      throw new Error("Failed to update group");
    }
    return response.json();
  },

  deleteGroup: async (groupId: string) => {
    const response = await fetchWithAuth(`/api/groups/${groupId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete group");
    }
    return response.json();
  },

  // Карточки
  getCards: async (groupId: string) => {
    const response = await fetchWithAuth(`/api/cards/group/${groupId}`);
    if (!response.ok) {
      throw new Error("Failed to fetch cards");
    }
    return response.json();
  },

  createCard: async (card: {
    groupId: string;
    frontLang: string;
    backLang: string;
    frontText: string;
    backText: string;
  }) => {
    const response = await fetchWithAuth("/api/cards", {
      method: "POST",
      body: JSON.stringify(card),
    });
    if (!response.ok) {
      throw new Error("Failed to create card");
    }
    return response.json();
  },

  bulkCreateCards: async (data: {
    groupId: string;
    frontLang: string;
    backLang: string;
    cards: string[];
  }) => {
    const response = await fetchWithAuth("/api/cards/bulk", {
      method: "POST",
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error("Failed to create cards");
    }
    return response.json();
  },

  updateCard: async (
    cardId: string,
    updates: {
      frontLang?: string;
      backLang?: string;
      frontText?: string;
      backText?: string;
    }
  ) => {
    const response = await fetchWithAuth(`/api/cards/${cardId}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    });
    if (!response.ok) {
      throw new Error("Failed to update card");
    }
    return response.json();
  },

  deleteCard: async (cardId: string) => {
    const response = await fetchWithAuth(`/api/cards/${cardId}`, {
      method: "DELETE",
    });
    if (!response.ok) {
      throw new Error("Failed to delete card");
    }
    return response.json();
  },
};
