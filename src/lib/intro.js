// Shared state for the homepage intro, so the loading screen and the intro overlay continue from the same percentage.

export const intro = {

    // true only if this tab first opened on the homepage (a real load or refresh)

    hardLoad: typeof window !== "undefined" && window.location.pathname === "/",
    played: false,                      // true once the intro has finished
    pct: 0,                             // the percentage currently shown
};
