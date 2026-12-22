"use client";

import { useRouter } from "next/navigation";
import {
    Check,
    GitCompareArrows,
    Heart,
    ShoppingBag,
    ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { Button } from "@/components/ui/button";
import { ROLES } from "@/constants/roles";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

export default function ProductPurchaseActions({ product }) {
    const router = useRouter();
    const { user } = useAuth();
    const { addItem, hasItem } = useCart();
    const { isWishlisted, toggleWishlist } = useWishlist();
    const { isComparing, toggleCompare } = useCompare();

    const inCart = hasItem(product.id);
    const saved = isWishlisted(product.id);
    const comparing = isComparing(product.id);
    const isOwnProduct = user && product.sellerId === user.id;

    const requireBuyer = (targetUrl) => {
        if (!user) {
            toast.info("Please log in to purchase digital assets.");
            router.push(`/login?redirect=${encodeURIComponent(targetUrl)}`);
            return false;
        }
        if (user.role !== ROLES.BUYER) {
            toast.error("Purchases are available for buyer accounts.");
            return false;
        }
        if (isOwnProduct) {
            toast.error("You cannot purchase your own product.");
            return false;
        }
        return true;
    };

    const handleBuyNow = () => {
        const checkoutUrl = `/checkout?buyNow=${product.id}`;
        if (!requireBuyer(checkoutUrl)) return;
        router.push(checkoutUrl);
    };

    const handleAddToCart = () => {
        if (!user) {
            toast.info("Please log in to add items to your cart and check out.");
            router.push(`/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`);
            return;
        }
        if (user.role !== ROLES.BUYER) {
            toast.error("Only buyer accounts can add items to the cart.");
            return;
        }
        if (isOwnProduct) {
            toast.error("You cannot purchase your own product.");
            return;
        }
        if (inCart) {
            router.push("/cart");
            return;
        }
        addItem(product);
    };

    return (
        <div className="space-y-3">
            <Button
                type="button"
                size="lg"
                className="h-12 w-full text-base"
                onClick={handleBuyNow}
            >
                <ShoppingBag className="size-4" />
                Buy Now
            </Button>

            <Button
                type="button"
                variant="outline"
                size="lg"
                className="h-12 w-full text-base"
                onClick={handleAddToCart}
            >
                {inCart ? (
                    <>
                        <Check className="size-4 text-success" />
                        View in Cart
                    </>
                ) : (
                    <>
                        <ShoppingCart className="size-4" />
                        Add to Cart
                    </>
                )}
            </Button>

            <div className="grid grid-cols-2 gap-3 pt-1">
                <Button
                    type="button"
                    variant="ghost"
                    className={cn(
                        "border",
                        saved && "border-primary/40 bg-primary/10 text-primary-ink"
                    )}
                    onClick={() => toggleWishlist(product.id, product.name)}
                >
                    <Heart className={cn("size-4", saved && "fill-primary text-primary")} />
                    {saved ? "Saved" : "Wishlist"}
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    className={cn(
                        "border",
                        comparing && "border-secondary/40 bg-secondary/10 text-secondary"
                    )}
                    onClick={() => toggleCompare(product)}
                >
                    <GitCompareArrows className="size-4" />
                    {comparing ? "Comparing" : "Compare"}
                </Button>
            </div>
        </div>
    );
}
