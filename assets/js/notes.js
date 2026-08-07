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
        marker.tabIndex = 0;

        /* Preview only makes sense when the note is not already beside the text:
           in margin mode it is in the gutter, and off means off. */
        function previewable() {
            return root.getAttribute('data-notes') === 'end';
        }

        marker.addEventListener('mouseenter', function () {
            if (previewable()) {
                showPopup(marker, note);
            }
        });
        marker.addEventListener('focus', function () {
            if (previewable()) {
                showPopup(marker, note);
            }
        });
        /* Delayed, so the pointer can travel from the marker into the popup —
           note text may contain links, and an instant hide made them
           unclickable. */
        marker.addEventListener('mouseleave', scheduleHide);
        marker.addEventListener('blur', scheduleHide);

        marker.addEventListener('click', function () {
            if (!previewable()) {
                return;
            }
            /* Return the note to the list before scrolling to it — while the
               popup is open the note lives inside the popup, not the page. */
            hidePopup();
            note.scrollIntoView({ behavior: 'smooth', block: 'center' });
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

    /* ── Hover/focus preview ──────────────────────────────────────────────
       While a note sits at the foot of the page, hovering its marker shows it
       in place. CSS alone cannot do this: in end mode the note has been
       reparented into the endnotes list, so `.marginnote-wrap:hover .marginnote`
       matches nothing. One shared popup is borrowed by whichever marker is
       active, so the note is never duplicated in the DOM. */
    const popup = document.createElement('div');
    popup.className = 'note-popup';
    popup.hidden = true;
    document.body.appendChild(popup);

    let popupOwner = null;
    let hideTimer = null;

    function cancelHide() {
        window.clearTimeout(hideTimer);
        hideTimer = null;
    }

    function scheduleHide() {
        cancelHide();
        hideTimer = window.setTimeout(hidePopup, 150);
    }

    function hidePopup() {
        cancelHide();
        if (!popupOwner) {
            return;
        }
        /* Put the note back where it was before it was borrowed. */
        popupOwner.slot.parent.insertBefore(popupOwner.note, popupOwner.slot.next);
        popupOwner = null;
        popup.hidden = true;
    }

    function showPopup(marker, note) {
        hidePopup();
        popupOwner = {
            note: note,
            slot: { parent: note.parentNode, next: note.nextSibling },
        };
        popup.appendChild(note);
        /* Park it off-screen before unhiding, so the measurement below happens
           somewhere harmless rather than at last show's coordinates. */
        popup.style.left = '-9999px';
        popup.style.top = '0';
        popup.hidden = false;

        /* Position under the marker, clamped into the viewport. */
        const m = marker.getBoundingClientRect();
        const p = popup.getBoundingClientRect();
        const margin = 12;
        let left = m.left + (m.width / 2) - (p.width / 2);
        left = Math.max(margin, Math.min(left, window.innerWidth - p.width - margin));
        let top = m.bottom + 6;
        if (top + p.height > window.innerHeight - margin) {
            top = Math.max(margin, m.top - p.height - 6);
        }
        popup.style.left = left + 'px';
        popup.style.top = top + 'px';
    }

    /* The popup is a hover target in its own right, so the pointer can travel
       from the marker onto it — note text may contain links, and an instant
       hide on mouseleave made those unclickable. */
    popup.addEventListener('mouseenter', cancelHide);
    popup.addEventListener('focusin', cancelHide);
    popup.addEventListener('mouseleave', scheduleHide);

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
        /* A borrowed note must go home before anything else moves it. */
        hidePopup();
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
