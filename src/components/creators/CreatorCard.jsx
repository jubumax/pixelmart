import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";

export default function CreatorCard({ creator }) {
    const { id, name, image, productCount } = creator;

    return (
        <li>
            <Link
                href={`/creators/${id}`}
                className="group flex h-full flex-col items-center rounded-2xl border bg-card p-6 text-center transition-all duration-300 ease-soft hover:-translate-y-1 hover:shadow-soft"
            >
                <span className="rounded-full border-2 border-primary p-1 transition-transform duration-300 ease-soft group-hover:scale-105">
                    <UserAvatar user={{ name, image }} className="size-20 text-2xl" />
                </span>

                <h3 className="mt-4 line-clamp-1 font-heading text-base font-semibold">
                    {name}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                    <span className="tabular-nums">{productCount}</span>{" "}
                    {productCount === 1 ? "product" : "products"}
                </p>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium">
                    View profile
                    <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>

            </Link>
        </li>
    );
}