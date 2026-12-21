const API_URL = process.env.NEXT_PUBLIC_API_URL;

export class ApiError extends Error {
    constructor(status, message, details) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.details = details;
    }
}

// All API call from here [Server Component & Client Component]
export async function apiFetch(
    path,
    { method = "GET", token, body, revalidate, signal } = {}
) {
    if (!API_URL) {
        throw new ApiError(500, "NEXT_PUBLIC_API_URL is not set in .env.local");
    }

    const headers = {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    const options = { method, headers, signal };
    if (body !== undefined) options.body = JSON.stringify(body);
    if (typeof revalidate === "number") options.next = { revalidate };
    else options.cache = "no-store";

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, options);
    } catch {
        throw new ApiError(
            0,
            "Cannot reach the server. Please check your connection and try again."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(
            response.status,
            data?.message || "Something went wrong. Please try again.",
            data?.details
        );
    }

    return data;
}