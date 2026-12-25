import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import FileStamp from "@/components/common/FileStamp";
import Rating from "@/components/common/Rating";
import { formatPrice } from "@/lib/format";

export default function ProductCard({ product }) {
    const {
        id,
        name,
        thumbnail,
        categoryName,
        shortDescription,
        price,
        discountPrice,
        finalPrice,
        sellerName,
        averageRating,
        reviewCount,
        fileType,
    } = product;

    const discountPercent = discountPrice
        ? Math.round((1 - discountPrice / price) * 100)
        : 0;


    return (
        <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 ease-soft hover:-translate-y-1 hover:shadow-soft">
            {/* Full card is clickable with same link */}
            <Link
                href={`/products/${id}`}
                aria-label={`View details of ${name}`}
                className="absolute inset-0 z-10 rounded-2xl"
            />

            <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={thumbnail}
                    alt={name}
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 ease-soft group-hover:scale-[1.04]"
                />

                <FileStamp type={fileType} className="absolute left-3 top-3" />

                {discountPercent > 0 && (
                    <span className="absolute right-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                        -{discountPercent}%
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                    {categoryName}
                </p>

                <h3 className="mt-2 line-clamp-1 font-heading text-lg font-semibold leading-snug transition-colors duration-200 group-hover:text-primary">
                    {name}
                </h3>

                <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-muted-foreground">
                    {shortDescription}
                </p>

                <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                    <Rating value={averageRating} count={reviewCount} />
                    <span className="truncate text-muted-foreground">by {sellerName}</span>
                </div>

                <div className="mt-auto border-t border-dashed pt-4">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-xl font-semibold tabular-nums">
                            {formatPrice(finalPrice)}
                        </span>

                        {discountPrice != null && (
                            <span className="text-sm text-muted-foreground tabular-nums line-through">
                                {formatPrice(price)}
                            </span>
                        )}
                    </div>

                    <span className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border bg-background text-sm font-medium">
                        View Details
                        <ArrowUpRight
                            aria-hidden="true"
                            className="size-4 shrink-0 text-foreground transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </span>
                </div>
            </div>
        </article>
    );
}