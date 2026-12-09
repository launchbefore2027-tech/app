import { useCallback, useRef } from "react";

export const useScratchScrollLock = () => {
    const locked = useRef(false);

    const preventScroll = useCallback((e: Event) => {
        e.preventDefault();
    }, []);

    const lockScroll = useCallback(() => {
        if (locked.current) return;
        locked.current = true;

        document.addEventListener("touchmove", preventScroll, { passive: false });
        document.addEventListener("wheel", preventScroll, { passive: false });

        document.body.style.touchAction = "none"; // iOS critical fix
    }, [preventScroll]);

    const unlockScroll = useCallback(() => {
        locked.current = false;

        document.removeEventListener("touchmove", preventScroll);
        document.removeEventListener("wheel", preventScroll);

        document.body.style.touchAction = ""; // Restore scrolling
    }, [preventScroll]);

    return { lockScroll, unlockScroll };
};
