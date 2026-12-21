export async function loadSafely(loader, label) {
    try {
        return { data: await loader(), failed: false };

    } catch (error) {
        console.error(`${label} failed:`, error.message);

        return { data: null, failed: true };
    }
}