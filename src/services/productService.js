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

export async function getRecentProducts(limit = 3) {
    const data = await apiFetch(`/products/recent?limit=${limit}`, {
        revalidate: 30,
    });
    return data.products;
}

export async function getProductById(id) {
    return apiFetch(`/products/${id}`);
}

export async function compareProducts(ids = []) {
    if (!ids.length) return [];
    const data = await apiFetch(`/products/compare?ids=${ids.join(",")}`);
    return data.products;
}

// Explore: { products, pagination }
export async function getProducts(params = {}) {
    const query = toQueryString(params);
    return apiFetch(`/products${query ? `?${query}` : ""}`, { revalidate: 30 });
}
