import { apiFetch } from "@/lib/api";

export async function getFeaturedCreators(limit = 6) {
    const data = await apiFetch(`/creators/featured?limit=${limit}`, {
        revalidate: 30,
    });
    return data.creators;
}

export async function getCreatorById(id) {
    const data = await apiFetch(`/creators/${id}`);
    return data.creator;
}
