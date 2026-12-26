import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import ScrollToTop from "@/components/common/ScrollToTop";

export default function SiteLayout({ children }) {
    return (
        <>
            <ScrollToTop />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </>
    );
}