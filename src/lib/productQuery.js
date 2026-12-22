const KEYS = [
    "search",
    "category",
    "minPrice",
    "maxPrice",
    "rating",
    "fileType",
    "sort",
    "page",
];

export function pickProductParams(raw = {}) {
    const params = {};

    for (const key of KEYS) {
        // same name at two times (?a=1&a=2) then first one
        const value = Array.isArray(raw[key]) ? raw[key][0] : raw[key];

        if (typeof value === "string" && value.trim() !== "") {
            params[key] = value.trim();
        }
    }

    return params;
}

export const toQueryString = (params) => new URLSearchParams(params).toString();


export function buildExploreUrl(params, overrides = {}) {
    const merged = { ...params, ...overrides };
    if (!("page" in overrides)) delete merged.page;

    const clean = Object.fromEntries(
        Object.entries(merged).filter(
            ([, value]) =>
                value !== undefined && value !== null && String(value).trim() !== ""
        )
    );

    const query = toQueryString(clean);
    return query ? `/explore?${query}` : "/explore";
}