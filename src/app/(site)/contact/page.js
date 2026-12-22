"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import Container from "@/components/common/Container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { contactInfo } from "@/constants/siteContent";

export default function ContactPage() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [sent, setSent] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        toast.success("Message received! Our support team will reply soon.");
        setSent(true);
        setForm({ name: "", email: "", subject: "", message: "" });
    };

    return (
        <section className="py-12 md:py-16">
            <Container className="max-w-5xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-secondary">
                    Get in Touch
                </p>
                <h1 className="mt-2 heading-section">Contact PixelMart</h1>
                <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                    Questions about an order, seller application, or licensing? Send us a message and we’ll respond within 1 business day.
                </p>

                <div className="mt-10 grid gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                        <div className="rounded-2xl border bg-card p-6">
                            <h2 className="font-heading text-lg font-semibold">
                                Support channels
                            </h2>

                            <ul className="mt-5 space-y-4 text-sm">
                                <li className="flex items-start gap-3">
                                    <Mail className="mt-0.5 size-4 text-primary" />
                                    <div>
                                        <p className="font-medium">Email</p>
                                        <a
                                            href={`mailto:${contactInfo.email}`}
                                            className="text-muted-foreground hover:text-foreground"
                                        >
                                            {contactInfo.email}
                                        </a>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <Phone className="mt-0.5 size-4 text-primary" />
                                    <div>
                                        <p className="font-medium">Phone</p>
                                        <p className="text-muted-foreground">{contactInfo.phone}</p>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <MapPin className="mt-0.5 size-4 text-primary" />
                                    <div>
                                        <p className="font-medium">Location</p>
                                        <p className="text-muted-foreground">
                                            {contactInfo.location}
                                        </p>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4 rounded-2xl border bg-card p-6 md:p-8 lg:col-span-7"
                    >
                        {sent && (
                            <div className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
                                Thanks for reaching out — we’ve logged your message.
                            </div>
                        )}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="contact-name">Name</Label>
                                <Input
                                    id="contact-name"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="mt-1.5"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="contact-email">Email</Label>
                                <Input
                                    id="contact-email"
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="mt-1.5"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="contact-subject">Subject</Label>
                            <Input
                                id="contact-subject"
                                value={form.subject}
                                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                                className="mt-1.5"
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="contact-message">Message</Label>
                            <textarea
                                id="contact-message"
                                rows={5}
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                                required
                            />
                        </div>

                        <Button type="submit" size="lg">
                            <Send className="size-4" />
                            Send Message
                        </Button>
                    </form>
                </div>
            </Container>
        </section>
    );
}
