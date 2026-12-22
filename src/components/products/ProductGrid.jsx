import ProductCard from "@/components/products/ProductCard";
import { cn } from "@/lib/utils";

export default function ProductGrid({
    products,
    className = "sm:grid-cols-2 lg:grid-cols-3",
}) {
    return (
        <div className={cn("grid gap-6", className)}>
            {products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    );
}