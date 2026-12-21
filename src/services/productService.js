import { apiFetch } from "@/lib/api";

export async function getFeaturedProducts(limit = 6) {
    const data = await apiFetch(`/products/featured?limit=${limit}`, {
        revalidate: 30,
    });

    return data.products;
}

export async function getTrendingProducts(limit = 6) {
    const data = await apiFetch(`/products/trending?limit=${limit}`, {
        revalidate: 30,
    });

    return data.products;
}