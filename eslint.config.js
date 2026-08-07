import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default [
    {
        // assets/js/ is BUILD OUTPUT (tsc emits it from assets/ts/). Linting it
        // would report on generated code and, worse, invite someone to fix a
        // finding in a file that the next build overwrites.
        ignores: ['assets/js/**', '_site/**'],
    },
    js.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['assets/ts/**/*.ts'],
        languageOptions: {
            ecmaVersion: 2022,
            // Every file is an IIFE with no top-level import/export, so it
            // compiles to a plain global script that runs from <script defer>.
            sourceType: 'script',
            globals: {
                // Covers document, window, navigator, localStorage, fetch,
                // IntersectionObserver, requestAnimationFrame, console, …
                // Fuse and Plotly are declared in types/globals.d.ts instead.
                ...globals.browser,
            },
        },
        rules: {
            // Adding an import or export would silently turn the file into an
            // ES module, and a plain <script defer> cannot load one — the site
            // would break at runtime with nothing failing at build time. If a
            // file genuinely needs to import, it needs a bundler and a
            // type="module" tag first; see tsconfig.json.
            'no-restricted-syntax': ['error',
                {
                    selector: 'ImportDeclaration',
                    message: 'These files compile to global scripts loaded with <script defer>, which cannot load ES modules. See tsconfig.json.',
                },
                {
                    selector: 'ExportNamedDeclaration, ExportDefaultDeclaration, ExportAllDeclaration',
                    message: 'These files compile to global scripts loaded with <script defer>, which cannot load ES modules. See tsconfig.json.',
                },
            ],

            '@typescript-eslint/no-unused-vars': ['warn', {
                argsIgnorePattern: '^_',
                caughtErrorsIgnorePattern: '^_',   // `catch (_e)` for ignorable failures
            }],
            'no-console':         'warn',
            'prefer-const':       'error',
            'eqeqeq':             ['error', 'always'],
            'curly':              ['error', 'all'],
            'semi':               ['error', 'always'],
            'quotes':             ['error', 'single', { avoidEscape: true }],
            'indent':             ['error', 4],
            'no-trailing-spaces': 'error',
            'eol-last':           'error',
        },
    },
    {
        // The ambient declarations describe CDN globals; `declare` bodies have
        // no implementations to lint.
        files: ['types/**/*.d.ts'],
        rules: {
            'no-unused-vars': 'off',
            '@typescript-eslint/no-unused-vars': 'off',
        },
    },
];
