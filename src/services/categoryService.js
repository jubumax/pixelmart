import { apiFetch } from "@/lib/api";

export async function getCategories() {
    const data = await apiFetch("/categories", { revalidate: 60 });
    return data.categories;
}