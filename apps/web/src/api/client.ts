// Vide en production : le front et l'API partagent la même adresse, l'image ne dépend pas du domaine.
const API_URL = import.meta.env.VITE_API_URL ?? ""

export class ApiError extends Error {
    status: number;
    body?: unknown;

    constructor(status: number, message: string, body?: unknown) {
        super(message);
        this.status = status;
        this.body = body;
    }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${API_URL}/api${path}`, {
        ...init,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...(init?.headers ?? {})
        }
    });

    if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new ApiError(res.status, body?.message ?? res.statusText, body);
    }

    // 204 : pas de corps à lire
    if (res.status === 204) return undefined as T;

    return res.json() as Promise<T>;
}