import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Container from "@/components/common/Container";
import FileStamp from "@/components/common/FileStamp";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
    return (
        <>
            <Navbar />

            <main className="flex flex-1 items-center">
                <Container className="section-y text-center">
                    <FileStamp type="404" className="mb-6 text-xs" />
                    <h1 className="heading-display">This file went missing.</h1>

                    <p className="mx-auto mt-5 max-w-md text-muted-foreground">
                        The page you are looking for does not exist or may have been moved.
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link href="/" className={buttonVariants()}>
                            <ArrowLeft className="size-4" /> Back to home
                        </Link>

                        <Link href="/explore" className={buttonVariants({ variant: "outline" })}>
                            Explore products
                        </Link>
                    </div>
                </Container>
            </main>

            <Footer />
        </>
    );
}