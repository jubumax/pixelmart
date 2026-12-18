import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Container from "@/components/common/Container";
import FileStamp from "@/components/common/FileStamp";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Access denied | PixelMart" };

export default function UnauthorizedPage() {
    return (
        <Container className="section-y text-center">
            <FileStamp type="403" className="mb-6 text-xs" />
            <h1 className="heading-display">This area is off limits.</h1>
            <p className="mx-auto mt-5 max-w-md text-muted-foreground">
                Your account does not have permission to open this page. If you think
                this is a mistake, try logging in with a different account.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/" className={buttonVariants()}>
                    <ArrowLeft className="size-4" /> Back to home
                </Link>
                <Link
                    href="/explore"
                    className={buttonVariants({ variant: "outline" })}
                >
                    Explore products
                </Link>
            </div>
        </Container>
    );
}