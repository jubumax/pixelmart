import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import {
    FaFacebookF,
    FaGithub,
    FaLinkedinIn,
    FaXTwitter,
} from "react-icons/fa6";
import Container from "@/components/common/Container";
import FileStamp from "@/components/common/FileStamp";
import Logo from "@/components/common/Logo";
import {
    contactInfo,
    footerLinks,
    siteConfig,
} from "@/constants/siteContent";

const socials = [
    { label: "X", href: "https://x.com", Icon: FaXTwitter },
    { label: "GitHub", href: "https://github.com", Icon: FaGithub },
    { label: "LinkedIn", href: "https://linkedin.com", Icon: FaLinkedinIn },
    { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF },
];


function FooterColumn({ title, links, className }) {
    return (
        <div className={className}>
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-background/50">
                {title}
            </h3>

            <ul className="mt-5 space-y-3">
                {links.map((link) => (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            className="text-sm text-background/80 transition-colors hover:text-primary"
                        >
                            {link.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}


export default function Footer() {
    const year = new Date().getFullYear();

    return (
        <footer className="mt-auto bg-foreground text-background">
            <Container className="py-16">
                <div className="grid gap-12 md:grid-cols-12">
                    <div className="md:col-span-4">
                        <Logo inverted />
                        <p className="mt-5 max-w-sm text-sm leading-relaxed text-background/65">
                            {siteConfig.description}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2">
                            {["FIG", "ZIP", "PSD", "PDF"].map((type) => (
                                <FileStamp
                                    key={type}
                                    type={type}
                                    className="border-background/40 bg-transparent text-background/80"
                                />
                            ))}
                        </div>
                    </div>

                    <FooterColumn
                        title="Marketplace"
                        links={footerLinks.marketplace}
                        className="md:col-span-2"
                    />
                    <FooterColumn
                        title="Legal"
                        links={footerLinks.legal}
                        className="md:col-span-2"
                    />

                    <div className="md:col-span-4">
                        <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-background/50">
                            Contact
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm text-background/80">
                            <li className="flex items-center gap-3">
                                <Mail className="size-4 text-primary" />
                                <a
                                    href={`mailto:${contactInfo.email}`}
                                    className="transition-colors hover:text-primary"
                                >
                                    {contactInfo.email}
                                </a>
                            </li>

                            <li className="flex items-center gap-3">
                                <Phone className="size-4 text-primary" />
                                <a
                                    href={`tel:${contactInfo.phone.replace(/[\s-]/g, "")}`}
                                    className="transition-colors hover:text-primary"
                                >
                                    {contactInfo.phone}
                                </a>
                            </li>

                            <li className="flex items-center gap-3">
                                <MapPin className="size-4 text-primary" />
                                <span>{contactInfo.location}</span>
                            </li>
                        </ul>

                        <div className="mt-6 flex gap-2">
                            {socials.map(({ label, href, Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="flex size-10 items-center justify-center rounded-full border border-background/20 text-background/80 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                                >
                                    <Icon className="size-4" />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-14 flex flex-col gap-3 border-t border-background/15 pt-6 text-sm text-background/55 sm:flex-row sm:items-center sm:justify-between">
                    <p>© {year} PixelMart | All rights reserved</p>
                    <p>Made with care in Bangladesh</p>
                </div>
            </Container>
        </footer>
    );
}