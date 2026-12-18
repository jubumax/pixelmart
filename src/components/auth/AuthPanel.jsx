import FileStamp from "@/components/common/FileStamp";
import Logo from "@/components/common/Logo";
import { cn } from "@/lib/utils";

const tiles = [
    {
        type: "FIG",
        title: "Dashboard UI Kit",
        pos: "left-0 top-0 -rotate-6 bg-primary text-primary-foreground",
    },
    {
        type: "ZIP",
        title: "SaaS Starter Code",
        pos: "left-28 top-28 rotate-3 bg-card text-foreground",
    },
    {
        type: "PSD",
        title: "Icon & Illustration Pack",
        pos: "left-6 top-56 -rotate-2 bg-secondary text-secondary-foreground",
    },
];


export default function AuthPanel() {
    return (
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex">
            <Logo inverted />

            <div className="relative my-12 h-[27rem]">
                {tiles.map((tile) => (
                    <div
                        key={tile.title}
                        className={cn("absolute w-64 rounded-2xl p-5 shadow-2xl", tile.pos)}
                    >
                        <FileStamp type={tile.type} />
                        
                        <p className="mt-8 font-heading text-lg font-semibold leading-tight">
                            {tile.title}
                        </p>

                        <div className="mt-4 space-y-1.5">
                            <div className="h-1.5 w-4/5 rounded-full bg-current opacity-20" />
                            <div className="h-1.5 w-3/5 rounded-full bg-current opacity-20" />
                        </div>
                    </div>
                ))}
            </div>

            <div>
                <h2 className="heading-section text-background">
                    Where creators ship their best work.
                </h2>
                <p className="mt-4 max-w-md text-background/65">
                    Buy verified digital assets, or open your own store and keep 90% of
                    every sale.
                </p>
            </div>
        </aside>
    );
}