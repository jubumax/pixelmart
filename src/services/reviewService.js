import { apiFetch } from "@/lib/api";

export async function getFeaturedReviews(limit = 6) {
    const data = await apiFetch(`/reviews/featured?limit=${limit}`, {
        revalidate: 30,
    });
    return data.reviews || [];
}

export async function getProductReviews(productId, page = 1, limit = 10) {
    return apiFetch(
        `/reviews/product/${productId}?page=${page}&limit=${limit}`
    );
}
