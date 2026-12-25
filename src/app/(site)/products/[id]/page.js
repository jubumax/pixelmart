import Link from "next/link";
import { notFound } from "next/navigation";
import {
    ArrowLeft,
    ArrowUpRight,
    Calendar,
    Download,
    HardDrive,
    ShieldCheck,
    Tag,
} from "lucide-react";
import Container from "@/components/common/Container";
import FileStamp from "@/components/common/FileStamp";
import Rating from "@/components/common/Rating";
import UserAvatar from "@/components/common/UserAvatar";
import ProductGallery from "@/components/products/ProductGallery";
import ProductPurchaseActions from "@/components/products/ProductPurchaseActions";
import ProductReviews from "@/components/products/ProductReviews";
import { formatDate, formatFileSize, formatPrice } from "@/lib/format";
import { getProductById } from "@/services/productService";

export async function generateMetadata({ params }) {
    const { id } = await params;
    try {
        const { product } = await getProductById(id);
        return {
            title: `${product.name} — PixelMart`,
            description: product.shortDescription,
        };
    } catch {
        return { title: "Product — PixelMart" };
    }
}

export default async function ProductDetailsPage({ params }) {
    const { id } = await params;
    let data;
    try {
        data = await getProductById(id);
    } catch (error) {
        if (error.status === 404) notFound();
        throw error;
    }

    const { product, seller } = data;

    return (
        <section className="py-10 md:py-14">
            <Container>
                <Link
                    href="/explore"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back to Explore
                </Link>

                <div className="mt-6 grid gap-10 lg:grid-cols-12">
                    {/* Left: Gallery + Description */}
                    <div className="lg:col-span-7">
                        <ProductGallery
                            thumbnail={product.thumbnail}
                            previewImages={product.previewImages}
                            name={product.name}
                        />

                        <div className="mt-8 rounded-2xl border bg-card p-6 md:p-8">
                            <h2 className="font-heading text-xl font-semibold">
                                About this asset
                            </h2>
                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-foreground/85">
                                {product.description}
                            </p>

                            {product.tags && product.tags.length > 0 && (
                                <div className="mt-6 border-t border-dashed pt-5">
                                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                                        <Tag className="size-3.5" />
                                        Tags
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {product.tags.map((tag) => (
                                            <Link
                                                key={tag}
                                                href={`/explore?search=${encodeURIComponent(tag)}`}
                                                className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                                            >
                                                #{tag}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Purchase Card + Seller */}
                    <div className="lg:col-span-5">
                        <div className="space-y-5 lg:sticky lg:top-24">
                            <div className="rounded-2xl border bg-card p-6 md:p-7">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-secondary">
                                        {product.categoryName}
                                    </span>
                                    <FileStamp type={product.fileType} />
                                    {product.discountPercent > 0 && (
                                        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground">
                                            Save {product.discountPercent}%
                                        </span>
                                    )}
                                </div>

                                <h1 className="mt-3 font-heading text-2xl font-semibold leading-tight md:text-3xl">
                                    {product.name}
                                </h1>

                                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                    {product.shortDescription}
                                </p>

                                <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                                    <Rating
                                        value={product.averageRating}
                                        count={product.reviewCount}
                                    />
                                    <span className="text-muted-foreground">
                                        {product.totalSales || 0} sales
                                    </span>
                                </div>

                                <div className="mt-5 flex items-baseline gap-3 border-y border-dashed py-4">
                                    <span className="font-heading text-3xl font-semibold tabular-nums">
                                        {formatPrice(product.finalPrice)}
                                    </span>
                                    {product.discountPrice != null && (
                                        <span className="text-base text-muted-foreground line-through tabular-nums">
                                            {formatPrice(product.price)}
                                        </span>
                                    )}
                                </div>

                                <div className="mt-5">
                                    <ProductPurchaseActions product={product} />
                                </div>

                                <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-4 text-xs">
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <HardDrive className="size-4 text-foreground/70" />
                                        <div>
                                            <dt className="font-mono uppercase tracking-wider">Size</dt>
                                            <dd className="font-medium text-foreground">
                                                {formatFileSize(product.fileSize)}
                                            </dd>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Calendar className="size-4 text-foreground/70" />
                                        <div>
                                            <dt className="font-mono uppercase tracking-wider">Updated</dt>

                                            {/* products alltime shows updated! */}
                                            <dd className="font-medium text-foreground">
                                                {formatDate(new Date())}
                                            </dd>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Download className="size-4 text-foreground/70" />
                                        <div>
                                            <dt className="font-mono uppercase tracking-wider">Delivery</dt>
                                            <dd className="font-medium text-foreground">
                                                Instant download
                                            </dd>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <ShieldCheck className="size-4 text-foreground/70" />
                                        <div>
                                            <dt className="font-mono uppercase tracking-wider">Checkout</dt>
                                            <dd className="font-medium text-foreground">
                                                Verified Stripe
                                            </dd>
                                        </div>
                                    </div>

                                </dl>
                            </div>

                            {/* Seller card */}
                            <Link
                                href={`/creators/${seller.id}`}
                                className="group flex items-center justify-between gap-4 rounded-2xl border bg-card p-5 transition-all hover:border-foreground/40 hover:shadow-soft"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <UserAvatar user={seller} size="md" />
                                    <div className="min-w-0">
                                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                                            Creator
                                        </p>
                                        <p className="truncate font-heading text-base font-semibold">
                                            {seller.name}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {seller.productCount} published{" "}
                                            {seller.productCount === 1 ? "asset" : "assets"}
                                        </p>
                                    </div>
                                </div>
                                <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                            </Link>
                        </div>
                    </div>
                </div>

                <ProductReviews productId={product.id} sellerId={seller.id} />
            </Container>
        </section>
    );
}
