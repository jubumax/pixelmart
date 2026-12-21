function ProductCardSkeleton() {
    return (
        <div className="overflow-hidden rounded-2xl border bg-card" aria-hidden="true">
            <div className="aspect-[4/3] animate-pulse bg-muted" />
            <div className="space-y-3 p-5">
                <div className="h-3 w-24 animate-pulse rounded-full bg-muted" />
                <div className="h-5 w-3/4 animate-pulse rounded-full bg-muted" />
                <div className="h-4 w-full animate-pulse rounded-full bg-muted" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted" />
                <div className="flex justify-between border-t border-dashed pt-4">
                    <div className="h-6 w-20 animate-pulse rounded-full bg-muted" />
                    <div className="h-5 w-24 animate-pulse rounded-full bg-muted" />
                </div>
            </div>
        </div>
    );
}

export default function ProductGridSkeleton({ count = 6 }) {
    return (
        <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label="Loading products"
        >
            {Array.from({ length: count }, (_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    );
}