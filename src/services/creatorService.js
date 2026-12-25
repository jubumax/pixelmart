import { apiFetch } from "@/lib/api";

export async function getFeaturedCreators(limit = 5) {
    const data = await apiFetch(`/creators/featured?limit=${limit}`, {
        revalidate: 30,
    });
    return data.creators;
}

export async function getCreatorById(id) {
    const data = await apiFetch(`/creators/${id}`);
    return data.creator;
}

export async function getCreators({ page = 1, limit = 12 } = {}) {
    return apiFetch(`/creators?page=${page}&limit=${limit}`, { revalidate: 30 });
}
