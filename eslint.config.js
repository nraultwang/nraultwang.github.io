import js from '@eslint/js';
import globals from 'globals';

export default [
    js.configs.recommended,
    {
        // Vendored third-party bundles are not ours to lint.
        ignores: ['assets/js/vendor/**'],
    },
    {
        files: ['assets/js/**/*.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'script',   // assets/js files are plain scripts (no ESM)
            globals: {
                // Covers document, window, navigator, localStorage, fetch,
                // IntersectionObserver, requestAnimationFrame, console, …
                ...globals.browser,
                Fuse:   'readonly',
                Plotly: 'readonly',
            },
        },
        rules: {
            'no-unused-vars':    ['warn', {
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
];
