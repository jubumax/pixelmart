import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Package, ShoppingBag, Star } from "lucide-react";
import Container from "@/components/common/Container";
import EmptyState from "@/components/common/EmptyState";
import UserAvatar from "@/components/common/UserAvatar";
import ProductGrid from "@/components/products/ProductGrid";
import { formatDate } from "@/lib/format";
import { getCreatorById } from "@/services/creatorService";
import { getProducts } from "@/services/productService";

export async function generateMetadata({ params }) {
    const { id } = await params;
    try {
        const creator = await getCreatorById(id);
        return {
            title: `${creator.name} — Creator on PixelMart`,
            description: creator.bio || `Browse digital assets published by ${creator.name}.`,
        };
    } catch {
        return { title: "Creator — PixelMart" };
    }
}

export default async function CreatorProfilePage({ params }) {
    const { id } = await params;
    let creator;
    try {
        creator = await getCreatorById(id);
    } catch (error) {
        if (error.status === 404) notFound();
        throw error;
    }

    const { products } = await getProducts({ seller: id, limit: 24, sort: "popular" });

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

                <div className="mt-6 rounded-2xl border bg-card p-6 md:p-8">
                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <UserAvatar user={creator} size="lg" />
                            <div>
                                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary">
                                    Verified Creator
                                </p>
                                <h1 className="mt-1 font-heading text-2xl font-semibold md:text-3xl">
                                    {creator.name}
                                </h1>
                                {creator.memberSince && (
                                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Calendar className="size-3.5" />
                                        Member since {formatDate(creator.memberSince)}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 rounded-xl border bg-muted/40 p-4 text-center sm:min-w-72">
                            <div>
                                <p className="inline-flex items-center gap-1 font-heading text-xl font-semibold tabular-nums">
                                    <Package className="size-4 text-primary" />
                                    {creator.productCount}
                                </p>
                                <p className="text-[11px] text-muted-foreground">Assets</p>
                            </div>
                            <div>
                                <p className="inline-flex items-center gap-1 font-heading text-xl font-semibold tabular-nums">
                                    <ShoppingBag className="size-4 text-secondary" />
                                    {creator.totalSales}
                                </p>
                                <p className="text-[11px] text-muted-foreground">Sales</p>
                            </div>
                            <div>
                                <p className="inline-flex items-center gap-1 font-heading text-xl font-semibold tabular-nums">
                                    <Star className="size-4 fill-warning text-warning" />
                                    {creator.averageRating ? creator.averageRating.toFixed(1) : "—"}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                    {creator.reviewCount} reviews
                                </p>
                            </div>
                        </div>
                    </div>

                    {creator.bio && (
                        <p className="mt-5 max-w-3xl border-t border-dashed pt-5 text-sm leading-relaxed text-foreground/85">
                            {creator.bio}
                        </p>
                    )}
                </div>

                <div className="mt-10">
                    <h2 className="font-heading text-2xl font-semibold">
                        Published assets ({products.length})
                    </h2>

                    <div className="mt-6">
                        {products.length === 0 ? (
                            <EmptyState
                                icon={Package}
                                title="No published assets yet"
                                description="This creator hasn't published any approved digital assets yet."
                            />
                        ) : (
                            <ProductGrid products={products} />
                        )}
                    </div>
                </div>
            </Container>
        </section>
    );
}
