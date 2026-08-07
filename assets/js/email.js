/* email.js — assemble mailto links at runtime.
 *
 * Keeps the full address out of the served HTML. Mark up a placeholder with the
 * two halves and, optionally, link text:
 *
 *   <a data-email-user="someone" data-email-domain="example.edu">Email</a>
 *   <p data-email-user="someone" data-email-domain="example.edu"></p>
 *
 * An empty element gets "user [at] domain" as its text; one with existing text
 * (e.g. "Email") keeps it. Replaces two near-identical inline snippets that had
 * drifted into different shapes in the footer and on the home page.
 */

(function () {
    'use strict';

    document.querySelectorAll('[data-email-user][data-email-domain]').forEach(function (el) {
        const user = el.dataset.emailUser;
        const domain = el.dataset.emailDomain;
        const address = user + '@' + domain;

        if (el.tagName === 'A') {
            el.href = 'mailto:' + address;
            if (el.textContent.trim() === '') {
                el.textContent = user + ' [at] ' + domain;
            }
            return;
        }

        const link = document.createElement('a');
        link.href = 'mailto:' + address;
        link.textContent = el.textContent.trim() || (user + ' [at] ' + domain);
        el.textContent = '';
        el.appendChild(link);
    });
})();
