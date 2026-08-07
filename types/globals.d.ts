/* Declarations for the libraries loaded from a CDN by _layouts/default.html.
 *
 * These arrive as globals at runtime, so there is nothing to import and no
 * @types/* package that would describe the right shape. Each declaration covers
 * only the surface this site actually calls — a narrow, honest description
 * beats a wide, wrong one, and anything unused here is a maintenance liability.
 *
 * Both are gated on front matter (`plotly: true`, and the search modal), so a
 * page can load without them. Code that uses them must already be defensive;
 * declaring them non-optional here does not change that.
 */

/** Fuse.js 6.6.2 — assets/ts/search.ts. Loaded lazily on first ⌘K. */
declare namespace FuseJs {
    interface Match {
        key?: string;
        value?: string;
        indices?: ReadonlyArray<readonly [number, number]>;
    }

    interface Result<T> {
        item: T;
        score?: number;
        matches?: ReadonlyArray<Match>;
    }

    interface Options<T> {
        keys?: ReadonlyArray<{ name: keyof T & string; weight?: number }>;
        threshold?: number;
        ignoreLocation?: boolean;
        minMatchCharLength?: number;
        includeScore?: boolean;
        includeMatches?: boolean;
        findAllMatches?: boolean;
    }

    interface Instance<T> {
        search(pattern: string): Array<Result<T>>;
    }
}

declare const Fuse: {
    new <T>(list: ReadonlyArray<T>, options?: FuseJs.Options<T>): FuseJs.Instance<T>;
};

/** Plotly 2.32.0 — assets/ts/widgets/damped-sinusoid.ts. */
declare const Plotly: {
    newPlot(
        root: HTMLElement,
        data: ReadonlyArray<Record<string, unknown>>,
        layout?: Record<string, unknown>,
        config?: Record<string, unknown>,
    ): Promise<unknown>;
};
