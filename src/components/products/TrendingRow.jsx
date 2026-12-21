import Link from "next/link";
import { Flame } from "lucide-react";
import Rating from "@/components/common/Rating";
import { formatPrice } from "@/lib/format";

export default function TrendingRow({ product, rank }) {
    const {
        id,
        name,
        thumbnail,
        categoryName,
        price,
        discountPrice,
        finalPrice,
        totalSales,
        averageRating,
        reviewCount,
    } = product;

    return (
        <li className="group relative flex items-center gap-4 rounded-2xl border bg-card p-3 pr-5 transition-all duration-300 ease-soft hover:-translate-y-0.5 hover:shadow-soft">
            <Link
                href={`/products/${id}`}
                aria-label={`View details of ${name}`}
                className="absolute inset-0 z-10 rounded-2xl"
            />

            <span
                aria-hidden="true"
                className="w-12 shrink-0 text-center font-heading text-4xl font-semibold leading-none tabular-nums text-foreground/15 transition-colors duration-300 group-hover:text-primary"
            >
                {String(rank).padStart(2, "0")}
            </span>

            <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={thumbnail}
                    alt={name}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 ease-soft group-hover:scale-105"
                />
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                    {categoryName}
                </p>

                <h3 className="mt-1 truncate font-heading text-base font-semibold leading-snug">
                    {name}
                </h3>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                        <Flame className="size-3.5 text-primary" aria-hidden="true" />
                        <span className="tabular-nums">{totalSales}</span> sold
                    </span>

                    <Rating value={averageRating} count={reviewCount} className="text-xs" />
                </div>
            </div>

            <div className="shrink-0 text-right">
                <p className="font-semibold tabular-nums">{formatPrice(finalPrice)}</p>

                {discountPrice != null && (
                    <p className="text-xs text-muted-foreground tabular-nums line-through">
                        {formatPrice(price)}
                    </p>
                )}
            </div>
        </li>
    );
}