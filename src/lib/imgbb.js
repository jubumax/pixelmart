const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadToImgbb(file) {
    if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error("Only JPG, PNG, WEBP or GIF images are allowed");
    }
    if (file.size > MAX_SIZE) {
        throw new Error("Image must be smaller than 5 MB");
    }

    const key = process.env.NEXT_PUBLIC_IMGBB_KEY;
    if (!key) throw new Error("Image upload is not configured yet");

    const formData = new FormData();
    formData.append("image", file);

    const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, {
        method: "POST",
        body: formData,
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || "Image upload failed");
    }
    return json.data.url;
}