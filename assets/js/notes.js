/* notes.js — reader control for sidenotes and margin notes.
 *
 * Three preferences, persisted in localStorage:
 *   margin  notes float into the right gutter
 *   end     notes are collected into a numbered "Notes" list at the end of the
 *           post, with links both ways
 *   off     notes are hidden and their markers dimmed
 *
 * Preference vs. effective mode. There is only a right gutter to float into
 * above the note-float breakpoint. Below it the notes used to become hover-only
 * popups, which meant the text was unreachable by touch and simply looked like
 * it had vanished when you narrowed the window. So "margin" degrades to "end"
 * whenever the gutter is gone: the preference is remembered and restored when
 * there is room again, but content is never hidden behind a hover.
 *
 * Only "end" moves DOM nodes; the others are CSS driven by data-notes on <html>.
 * Each note's original position is recorded up front so margin mode restores it
 * exactly.
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'notes-mode';
    const MODES = ['margin', 'end', 'off'];
    const LABELS = { margin: 'Margin', end: 'End', off: 'Off' };

    const root = document.documentElement;
    const post = document.querySelector('.post-content') || document.getElementById('main-content');
    if (!post) {
        return;
    }

    const notes = Array.from(post.querySelectorAll('.sidenote, .marginnote'));
    if (notes.length === 0) {
        return;
    }

    /* Where each note started, so margin mode can put it back exactly. */
    const home = notes.map(function (note) {
        return { node: note, parent: note.parentNode, next: note.nextSibling };
    });

    /* Marker = the superscript number or the dagger that sits before the note. */
    function markerFor(note) {
        const wrap = note.closest('.sidenote-wrap, .marginnote-wrap');
        return wrap ? wrap.querySelector('.sidenote-ref, .marginnote-marker') : null;
    }

    /* ── Build the endnotes container (empty until "end" is selected) ── */
    const aside = document.createElement('aside');
    aside.className = 'endnotes';
    aside.hidden = true;

    const heading = document.createElement('h2');
    heading.id = 'notes';
    heading.className = 'endnotes-heading';
    heading.textContent = 'Notes';

    const list = document.createElement('ol');
    list.className = 'endnotes-list';

    aside.appendChild(heading);
    aside.appendChild(list);
    post.appendChild(aside);

    /* Stable ids so the markers and back-links can point at each other, plus a
       click handler that jumps to the endnote while in end mode. */
    notes.forEach(function (note, i) {
        const n = i + 1;
        note.id = 'note-' + n;
        const marker = markerFor(note);
        if (!marker) {
            return;
        }
        marker.id = 'noteref-' + n;
        marker.setAttribute('data-note', String(n));
        marker.addEventListener('click', function () {
            if (root.getAttribute('data-notes') === 'end') {
                note.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        });
    });

    function toEnd() {
        notes.forEach(function (note, i) {
            const item = document.createElement('li');
            item.className = 'endnotes-item';
            item.appendChild(note);

            const back = document.createElement('a');
            back.className = 'endnotes-back';
            back.href = '#noteref-' + (i + 1);
            back.textContent = '↩';
            back.setAttribute('aria-label', 'Back to reference ' + (i + 1));
            item.appendChild(back);

            list.appendChild(item);
        });
        aside.hidden = false;
    }

    function toMargin() {
        home.forEach(function (slot) {
            slot.parent.insertBefore(slot.node, slot.next);
        });
        list.innerHTML = '';
        aside.hidden = true;
    }

    /* Keep this breakpoint in step with bp-note-float in assets/css/style.css. */
    const hasGutter = window.matchMedia('(min-width: 1361px)');

    let preference = 'margin';
    let current = null;

    /* What we can actually render, given the viewport. */
    function effective(pref) {
        return (pref === 'margin' && !hasGutter.matches) ? 'end' : pref;
    }

    function render(mode) {
        if (mode === current) {
            return;
        }
        /* Always restore first, so every transition starts from a known state. */
        if (current === 'end') {
            toMargin();
        }
        if (mode === 'end') {
            toEnd();
        }
        root.setAttribute('data-notes', mode);
        current = mode;
    }

    function syncControls() {
        Array.from(controls.querySelectorAll('button')).forEach(function (b) {
            const on = b.dataset.mode === preference;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        /* Explain the override rather than silently contradicting the button. */
        const overridden = preference === 'margin' && effective(preference) !== 'margin';
        hint.hidden = !overridden;
    }

    function select(pref) {
        preference = pref;
        render(effective(pref));
        syncControls();
        try {
            window.localStorage.setItem(STORAGE_KEY, pref);
        } catch (_e) {
            /* Private browsing — the choice still applies for this page view. */
        }
    }

    hasGutter.addEventListener('change', function () {
        render(effective(preference));
        syncControls();
    });

    /* ── Control ── */
    const controls = document.createElement('div');
    controls.className = 'notes-toggle';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Note display');

    const caption = document.createElement('span');
    caption.className = 'notes-toggle-label';
    caption.textContent = 'Notes';
    controls.appendChild(caption);

    MODES.forEach(function (mode) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.mode = mode;
        b.textContent = LABELS[mode];
        b.addEventListener('click', function () { select(mode); });
        controls.appendChild(b);
    });

    /* Shown only while the window is too narrow to honour a Margin preference. */
    const hint = document.createElement('span');
    hint.className = 'notes-toggle-hint';
    hint.hidden = true;
    hint.textContent = 'shown at end — window too narrow for a margin';
    controls.appendChild(hint);

    const header = document.querySelector('.post-header');
    if (header) {
        header.appendChild(controls);
    } else {
        post.insertBefore(controls, post.firstChild);
    }

    let saved = null;
    try {
        saved = window.localStorage.getItem(STORAGE_KEY);
    } catch (_e) {
        saved = null;
    }
    select(MODES.indexOf(saved) === -1 ? 'margin' : saved);
})();
