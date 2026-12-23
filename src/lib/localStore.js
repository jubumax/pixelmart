const EMPTY = [];

export function createLocalArrayStore(key, normalize = (items) => items) {
    let cache;
    const listeners = new Set();

    function getSnapshot() {
        if (cache === undefined) {
            try {
                const parsed = JSON.parse(localStorage.getItem(key) || "null");
                cache = Array.isArray(parsed) ? normalize(parsed) : EMPTY;
            } catch {
                cache = EMPTY;
            }
        }
        return cache;
    }

    function set(next) {
        cache = next;
        try {
            localStorage.setItem(key, JSON.stringify(next));
        } catch {
        }
        listeners.forEach((listener) => listener());
    }

    function subscribe(listener) {
        listeners.add(listener);
        const onStorage = (event) => {
            if (event.key !== key) return;
            cache = undefined;
            listener();
        };
        window.addEventListener("storage", onStorage);
        return () => {
            listeners.delete(listener);
            window.removeEventListener("storage", onStorage);
        };
    }

    return {
        subscribe,
        getSnapshot,
        getServerSnapshot: () => EMPTY,
        set,
    };
}


const noopSubscribe = () => () => { };
export const hydratedStore = {
    subscribe: noopSubscribe,
    getSnapshot: () => true,
    getServerSnapshot: () => false,
};
