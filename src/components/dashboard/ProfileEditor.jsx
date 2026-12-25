"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import Loader from "@/components/common/Loader";
import StatusBadge from "@/components/dashboard/StatusBadge";
import UserAvatar from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authFetch } from "@/lib/authFetch";
import { uploadToImgbb } from "@/lib/imgbb";
import { formatDate } from "@/lib/format";

const toForm = (p) => ({
    name: p?.name || "",
    image: p?.image || "",
    phone: p?.phone || "",
    bio: p?.bio || "",
});

export default function ProfileEditor({ extraHeader = null }) {
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState(toForm(null));
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        let ignore = false;
        authFetch("/users/me")
            .then((data) => {
                if (ignore) return;
                setProfile(data.user);
                setForm(toForm(data.user));
            })
            .catch((error) => {
                if (!ignore) toast.error(error.message || "Could not load profile.");
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });
        return () => {
            ignore = true;
        };
    }, []);

    const handleCancel = () => {
        setForm(toForm(profile));
        setEditing(false);
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const url = await uploadToImgbb(file);
            setForm((prev) => ({ ...prev, image: url }));
            toast.success("Photo uploaded. Click Save Changes to update your profile.");
        } catch (error) {
            toast.error(error.message || "Image upload failed.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = await authFetch("/users/me", {
                method: "PATCH",
                body: {
                    name: form.name.trim(),
                    image: form.image.trim(),
                    phone: form.phone.trim(),
                    bio: form.bio.trim(),
                },
            });
            setProfile(data.user);
            setForm(toForm(data.user));
            setEditing(false);
            toast.success("Profile updated successfully.");
        } catch (error) {
            const fieldErrors = error.details?.errors;
            const first = fieldErrors ? Object.values(fieldErrors)[0] : null;
            toast.error(first || error.message || "Could not update profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loader />;

    return (
        <div className="grid gap-6 lg:grid-cols-12">
            {/* Summary card */}
            <div className="space-y-4 lg:col-span-4">
                <div className="rounded-2xl border bg-card p-6 text-center">
                    <div className="mx-auto w-fit">
                        <UserAvatar
                            user={{
                                name: profile?.name,
                                image: editing ? form.image : profile?.image,
                            }}
                            size="lg"
                        />
                    </div>
                    <h2 className="mt-4 font-heading text-xl font-semibold">
                        {profile?.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">{profile?.email}</p>

                    <div className="mt-4 flex justify-center gap-2">
                        <StatusBadge status={profile?.role} />
                        <StatusBadge status={profile?.status} />
                    </div>

                    <p className="mt-4 border-t border-dashed pt-4 text-xs text-muted-foreground">
                        Member since {formatDate(profile?.createdAt)}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                        Role and account status are managed by platform administrators.
                    </p>
                </div>

                {extraHeader}
            </div>

            {/* Details / edit */}
            <div className="rounded-2xl border bg-card p-6 md:p-8 lg:col-span-8">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-heading text-xl font-semibold">
                        Account Information
                    </h2>
                    {!editing && (
                        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                            <Pencil className="size-3.5" />
                            Edit Profile
                        </Button>
                    )}
                </div>

                {!editing ? (
                    <dl className="mt-6 space-y-5 text-sm">
                        <div>
                            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Display Name
                            </dt>
                            <dd className="mt-1 font-medium">{profile?.name}</dd>
                        </div>
                        <div>
                            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Phone
                            </dt>
                            <dd className="mt-1 font-medium">{profile?.phone || "Not added yet"}</dd>
                        </div>
                        <div>
                            <dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                                Bio
                            </dt>
                            <dd className="mt-1 whitespace-pre-line leading-relaxed text-foreground/85">
                                {profile?.bio || "Tell buyers or creators a bit about yourself."}
                            </dd>
                        </div>
                    </dl>
                ) : (
                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div>
                            <Label htmlFor="prof-name">Display Name</Label>
                            <Input
                                id="prof-name"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                className="mt-1.5"
                                required
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <Label htmlFor="prof-phone">Phone</Label>
                                <Input
                                    id="prof-phone"
                                    value={form.phone}
                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                    placeholder="+880 1XXX XXXXXX"
                                    className="mt-1.5"
                                />
                            </div>

                            <div>
                                <Label htmlFor="prof-image">Profile Image URL</Label>
                                <div className="mt-1.5 flex gap-2">
                                    <Input
                                        id="prof-image"
                                        type="url"
                                        value={form.image}
                                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                                        placeholder="https://..."
                                    />
                                    <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium hover:bg-accent">
                                        {uploading ? (
                                            <Loader2 className="size-3.5 animate-spin" />
                                        ) : (
                                            <Upload className="size-3.5" />
                                        )}
                                        Upload
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handlePhotoUpload}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label htmlFor="prof-bio">Bio</Label>
                            <textarea
                                id="prof-bio"
                                rows={4}
                                value={form.bio}
                                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                                placeholder="Tell buyers or creators a bit about yourself..."
                                className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
                            />
                        </div>

                        <div className="flex gap-2">
                            <Button type="submit" size="lg" disabled={saving || uploading}>
                                {saving ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    <Save className="size-4" />
                                )}
                                Save Changes
                            </Button>
                            <Button type="button" variant="outline" size="lg" onClick={handleCancel}>
                                <X className="size-4" />
                                Cancel
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
