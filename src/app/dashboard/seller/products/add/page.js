"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { authFetch } from "@/lib/authFetch";
import { formatFileSize } from "@/lib/format";
import { uploadToImgbb } from "@/lib/imgbb";
import { Select } from "@/components/ui/select";

const ALLOWED_TYPES = ["ZIP", "PDF", "FIG", "PSD", "AI", "SVG", "PNG", "PPTX", "EPUB"];
const MAX_FILE_BYTES = 50 * 1024 * 1024;

export default function SellerAddProductPage() {
    const router = useRouter();
    const [categories, setCategories] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [uploadingPreview, setUploadingPreview] = useState(false);
    const [uploadingAsset, setUploadingAsset] = useState(false);
    const [errors, setErrors] = useState({});

    const [previewInput, setPreviewInput] = useState("");
    const [form, setForm] = useState({
        name: "",
        category: "",
        shortDescription: "",
        description: "",
        thumbnail: "",
        previewImages: [],
        price: "",
        discountPrice: "",
        tagsText: "",
        fileType: "ZIP",
        fileKey: "",
        fileName: "",
        fileSize: 0,
    });

    useEffect(() => {
        apiFetch("/categories")
            .then((data) => setCategories(data.categories || []))
            .catch(() => toast.error("Could not load categories."));
    }, []);

    const handleThumbUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingThumb(true);
        try {
            const url = await uploadToImgbb(file);
            setForm((prev) => ({ ...prev, thumbnail: url }));
            toast.success("Thumbnail uploaded.");
        } catch (err) {
            toast.error(err.message || "Thumbnail upload failed.");
        } finally {
            setUploadingThumb(false);
        }
    };

    const handlePreviewUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (form.previewImages.length >= 6) {
            toast.error("Maximum 6 preview images allowed.");
            return;
        }
        setUploadingPreview(true);
        try {
            const url = await uploadToImgbb(file);
            setForm((prev) => ({
                ...prev,
                previewImages: [...prev.previewImages, url],
            }));
            toast.success("Preview image added.");
        } catch (err) {
            toast.error(err.message || "Preview upload failed.");
        } finally {
            setUploadingPreview(false);
        }
    };

    const addPreviewUrl = () => {
        const url = previewInput.trim();
        if (!url) return;
        if (form.previewImages.length >= 6) {
            toast.error("Maximum 6 preview images allowed.");
            return;
        }
        if (!/^https?:\/\//i.test(url)) {
            toast.error("Enter a valid https:// image URL.");
            return;
        }
        setForm((prev) => ({
            ...prev,
            previewImages: [...prev.previewImages, url],
        }));
        setPreviewInput("");
    };

    const removePreview = (idx) => {
        setForm((prev) => ({
            ...prev,
            previewImages: prev.previewImages.filter((_, i) => i !== idx),
        }));
    };

    const handleAssetUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const ext = (file.name.split(".").pop() || "").toUpperCase();
        if (!ALLOWED_TYPES.includes(ext)) {
            toast.error(`Allowed file types: ${ALLOWED_TYPES.join(", ")}`);
            return;
        }
        if (file.size > MAX_FILE_BYTES) {
            toast.error("Digital asset file must be 50 MB or smaller.");
            return;
        }

        setUploadingAsset(true);
        try {
            const signRes = await authFetch("/seller/uploads/product-file", {
                method: "POST",
                body: { fileName: file.name, size: file.size },
            });

            const uploadRes = await fetch(signRes.upload.signedUrl, {
                method: "PUT",
                headers: {
                    "Content-Type": file.type || "application/octet-stream",
                },
                body: file,
            });

            if (!uploadRes.ok) {
                throw new Error("Could not upload file to private storage.");
            }

            setForm((prev) => ({
                ...prev,
                fileKey: signRes.upload.key,
                fileName: file.name,
                fileType: ext,
                fileSize: file.size,
            }));
            toast.success("Digital file uploaded privately to storage!");
        } catch (err) {
            toast.error(err.message || "File upload failed.");
        } finally {
            setUploadingAsset(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const tags = form.tagsText
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);

        const price = Math.round(Number(form.price) * 100) / 100;
        const discountPrice =
            form.discountPrice.trim() !== ""
                ? Math.round(Number(form.discountPrice) * 100) / 100
                : null;

        const payload = {
            name: form.name.trim(),
            category: form.category,
            shortDescription: form.shortDescription.trim(),
            description: form.description.trim(),
            thumbnail: form.thumbnail.trim(),
            previewImages:
                form.previewImages.length > 0
                    ? form.previewImages
                    : form.thumbnail.trim()
                        ? [form.thumbnail.trim()]
                        : [],
            price,
            discountPrice,
            tags,
            fileType: form.fileType,
            fileKey: form.fileKey,
            fileName: form.fileName,
        };

        setSubmitting(true);
        try {
            await authFetch("/seller/products", {
                method: "POST",
                body: payload,
            });
            toast.success("Product submitted for admin approval!");
            router.push("/dashboard/seller/products");
        } catch (err) {
            if (err.details?.errors) setErrors(err.details.errors);
            toast.error(err.message || "Could not submit product.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl">
            <div className="mb-6">
                <h2 className="font-heading text-xl font-semibold">
                    Submit a New Digital Product
                </h2>
                <p className="text-sm text-muted-foreground">
                    New listings start with Pending status and go live once approved by an admin.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border bg-card p-6 md:p-8"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <Label htmlFor="p-name">Product Name</Label>
                        <Input
                            id="p-name"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="e.g. Minimal SaaS Dashboard UI Kit"
                            className="mt-1.5"
                            required
                        />
                        {errors.name && (
                            <p className="mt-1 text-xs text-destructive">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="p-cat">Category</Label>
                        <Select
                            id="p-cat"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            required
                            className="mt-1.5 h-9 w-full rounded-lg border border-input bg-background px-3 text-sm"
                        >
                            <option value="">Select category...</option>
                            {categories.map((cat) => (
                                <option key={cat.slug} value={cat.slug}>
                                    {cat.name}
                                </option>
                            ))}
                        </Select>
                        {errors.category && (
                            <p className="mt-1 text-xs text-destructive">{errors.category}</p>
                        )}
                    </div>
                </div>

                <div>
                    <Label htmlFor="p-short">
                        Short Description ({form.shortDescription.length}/160)
                    </Label>
                    <Input
                        id="p-short"
                        value={form.shortDescription}
                        onChange={(e) =>
                            setForm({ ...form, shortDescription: e.target.value })
                        }
                        placeholder="One crisp line summarizing what buyers get (10–160 chars)"
                        className="mt-1.5"
                        maxLength={160}
                        required
                    />
                    {errors.shortDescription && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.shortDescription}
                        </p>
                    )}
                </div>

                <div>
                    <Label htmlFor="p-desc">Full Description</Label>
                    <textarea
                        id="p-desc"
                        rows={5}
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                        placeholder="Detail what's included, compatible software, license notes, and usage tips (min 30 chars)..."
                        className="mt-1.5 w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm"
                        minLength={30}
                        required
                    />
                    {errors.description && (
                        <p className="mt-1 text-xs text-destructive">{errors.description}</p>
                    )}
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                    <div>
                        <Label htmlFor="p-price">Regular Price ($)</Label>
                        <Input
                            id="p-price"
                            type="number"
                            step="0.01"
                            min="1"
                            max="10000"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            placeholder="29.00"
                            className="mt-1.5"
                            required
                        />
                        {errors.price && (
                            <p className="mt-1 text-xs text-destructive">{errors.price}</p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="p-discount">Discount Price (optional)</Label>
                        <Input
                            id="p-discount"
                            type="number"
                            step="0.01"
                            min="1"
                            max="10000"
                            value={form.discountPrice}
                            onChange={(e) =>
                                setForm({ ...form, discountPrice: e.target.value })
                            }
                            placeholder="19.00"
                            className="mt-1.5"
                        />
                        {errors.discountPrice && (
                            <p className="mt-1 text-xs text-destructive">
                                {errors.discountPrice}
                            </p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="p-tags">Tags (comma-separated)</Label>
                        <Input
                            id="p-tags"
                            value={form.tagsText}
                            onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                            placeholder="figma, saas, dark-mode"
                            className="mt-1.5"
                            required
                        />
                        {errors.tags && (
                            <p className="mt-1 text-xs text-destructive">{errors.tags}</p>
                        )}
                    </div>
                </div>

                {/* Thumbnail */}
                <div>
                    <Label htmlFor="p-thumb">Thumbnail Image</Label>
                    <div className="mt-1.5 flex gap-2">
                        <Input
                            id="p-thumb"
                            type="url"
                            value={form.thumbnail}
                            onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                            placeholder="https://... or upload via imgbb"
                            required
                        />
                        <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium hover:bg-accent">
                            {uploadingThumb ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Upload className="size-3.5" />
                            )}
                            Upload
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleThumbUpload}
                                className="hidden"
                            />
                        </label>
                    </div>
                    {form.thumbnail && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                            src={form.thumbnail}
                            alt="Thumbnail preview"
                            className="mt-3 aspect-[4/3] w-44 rounded-xl border bg-muted object-cover"
                        />
                    )}
                    {errors.thumbnail && (
                        <p className="mt-1 text-xs text-destructive">{errors.thumbnail}</p>
                    )}
                </div>

                {/* Preview images */}
                <div>
                    <Label>Preview Images (1–6 images)</Label>
                    <div className="mt-1.5 flex gap-2">
                        <Input
                            type="url"
                            value={previewInput}
                            onChange={(e) => setPreviewInput(e.target.value)}
                            placeholder="Paste preview image URL and click Add"
                        />
                        <Button type="button" variant="outline" onClick={addPreviewUrl}>
                            Add
                        </Button>
                        <label className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-3 text-xs font-medium hover:bg-accent">
                            {uploadingPreview ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Upload className="size-3.5" />
                            )}
                            Upload
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handlePreviewUpload}
                                className="hidden"
                            />
                        </label>
                    </div>

                    {form.previewImages.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-3">
                            {form.previewImages.map((src, idx) => (
                                <div key={`${src}-${idx}`} className="relative">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={src}
                                        alt={`Preview ${idx + 1}`}
                                        className="size-20 rounded-xl border object-cover"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removePreview(idx)}
                                        className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-destructive text-white"
                                    >
                                        <X className="size-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                    {errors.previewImages && (
                        <p className="mt-1 text-xs text-destructive">
                            {errors.previewImages}
                        </p>
                    )}
                </div>

                {/* Private digital asset file */}
                <div className="rounded-xl border border-dashed bg-muted/40 p-5">
                    <Label>Private Digital Product File (max 50 MB)</Label>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Allowed formats: {ALLOWED_TYPES.join(", ")}. Stored privately in Supabase Storage; buyers only receive expiring signed download links after payment.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border bg-card px-4 text-sm font-medium transition-colors hover:border-foreground">
                            {uploadingAsset ? (
                                <Loader2 className="size-4 animate-spin" />
                            ) : (
                                <Upload className="size-4" />
                            )}
                            {uploadingAsset ? "Uploading privately..." : "Choose & Upload File"}
                            <input
                                type="file"
                                onChange={handleAssetUpload}
                                disabled={uploadingAsset}
                                className="hidden"
                            />
                        </label>

                        {form.fileKey && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-3 py-1.5 text-xs font-medium text-success">
                                <CheckCircle2 className="size-3.5" />
                                {form.fileName} ({form.fileType},{" "}
                                {formatFileSize(form.fileSize)})
                            </span>
                        )}
                    </div>
                    {(errors.fileKey || errors.fileName || errors.fileType) && (
                        <p className="mt-2 text-xs text-destructive">
                            {errors.fileKey || errors.fileName || errors.fileType}
                        </p>
                    )}
                </div>

                <div className="flex justify-end gap-3 border-t border-dashed pt-5">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => router.push("/dashboard/seller/products")}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        size="lg"
                        disabled={submitting || uploadingAsset || uploadingThumb || uploadingPreview}
                    >
                        {submitting && <Loader2 className="size-4 animate-spin" />}
                        Submit for Approval
                    </Button>
                </div>
            </form>
        </div>
    );
}
