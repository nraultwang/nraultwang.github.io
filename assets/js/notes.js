/* notes.js — reader control for sidenotes and margin notes.
 *
 * Three modes, persisted in localStorage:
 *   margin  notes float into the right gutter (default; falls back to hover
 *           popups below the note-float breakpoint, handled entirely in CSS)
 *   end     notes are collected into a numbered "Notes" list at the end of the
 *           post, with links both ways
 *   off     notes are hidden and their markers dimmed
 *
 * Only "end" needs to move DOM nodes; the other two are pure CSS driven by the
 * data-notes attribute on <html>. Each note's original position is recorded up
 * front so returning to margin mode restores it exactly.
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

    let current = null;

    function apply(mode) {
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

        Array.from(controls.querySelectorAll('button')).forEach(function (b) {
            const on = b.dataset.mode === mode;
            b.classList.toggle('is-active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });

        try {
            window.localStorage.setItem(STORAGE_KEY, mode);
        } catch (_e) {
            /* Private browsing — mode still applies for this page view. */
        }
    }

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
        b.addEventListener('click', function () { apply(mode); });
        controls.appendChild(b);
    });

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
    apply(MODES.indexOf(saved) === -1 ? 'margin' : saved);
})();
