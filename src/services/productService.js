import { apiFetch } from "@/lib/api";
import { toQueryString } from "@/lib/productQuery";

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

// Explore: { products, pagination }
export async function getProducts(params = {}) {
    const query = toQueryString(params);

    return apiFetch(`/products${query ? `?${query}` : ""}`, { revalidate: 30 });
}