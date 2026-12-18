"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, Upload } from "lucide-react";
import UserAvatar from "@/components/common/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { uploadToImgbb } from "@/lib/imgbb";
import { cn } from "@/lib/utils";


const modes = [
    { id: "link", label: "Link", Icon: Link2 },
    { id: "upload", label: "Upload", Icon: Upload },
];

export default function PhotoField({ value, onChange, name, error }) {
    const [mode, setMode] = useState("link");
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const fileRef = useRef(null);

    const handleFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadError("");
        setUploading(true);
        try {
            const url = await uploadToImgbb(file);
            onChange(url);
        } catch (err) {
            setUploadError(err.message);
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <Label>
                    Profile photo{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                
                <div className="inline-flex rounded-lg border bg-muted p-0.5 text-xs">
                    {modes.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setMode(id)}
                            className={cn(
                                "inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors",
                                mode === id
                                    ? "bg-card text-foreground shadow-sm"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Icon className="size-3" /> {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex items-center gap-3">
                <UserAvatar
                    key={value}
                    user={{ name, image: value }}
                    className="size-12 shrink-0"
                />

                {mode === "link" ? (
                    <Input
                        type="url"
                        inputMode="url"
                        placeholder="https://example.com/photo.jpg"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        aria-invalid={!!error}
                    />
                ) : (
                    <>
                        <input
                            ref={fileRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/gif"
                            className="sr-only"
                            onChange={handleFile}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            className="flex-1"
                            disabled={uploading}
                            onClick={() => fileRef.current?.click()}
                        >
                            {uploading ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" /> Uploading...
                                </>
                            ) : (
                                <>
                                    <ImagePlus className="size-4" /> Choose image
                                </>
                            )}
                        </Button>
                    </>
                )}
            </div>

            {(error || uploadError) && (
                <p className="text-sm text-destructive">{error || uploadError}</p>
            )}
        </div>
    );
}