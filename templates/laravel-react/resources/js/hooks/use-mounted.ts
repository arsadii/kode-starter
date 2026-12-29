import * as React from 'react';

const subscribe = () => () => {};

/**
 * Returns false during server rendering and the first client render, then true.
 * Use it to avoid hydration mismatches for theme- or viewport-dependent UI.
 */
export function useMounted() {
    return React.useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
