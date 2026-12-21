import { apiFetch } from "@/lib/api";

export async function getFeaturedCreators(limit = 6) {
    const data = await apiFetch(`/creators/featured?limit=${limit}`, {
        revalidate: 30,
    });

    return data.creators;
}