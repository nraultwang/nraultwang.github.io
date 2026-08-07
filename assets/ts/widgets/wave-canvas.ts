/* wave-canvas — animated sine wave on a <canvas>, no framework.
 *
 * Mounted by {% include widget.html name="wave-canvas" height="100px" %}.
 * Demonstrates the escape hatch for custom interactive content.
 */

(function () {
    'use strict';

    /** Shape of the JSON in `data-params`, set from `widget.html`. */
    interface Params {
        speed?: number;
        cycles?: number;
    }

    function start(host: HTMLElement, params: Params) {
        const speed = params.speed || 0.04;
        const cycles = params.cycles || 4;

        const canvas = document.createElement('canvas');
        canvas.height = 100;
        canvas.style.width = '100%';
        canvas.style.display = 'block';
        canvas.style.borderRadius = '4px';
        canvas.style.background = 'var(--bg-secondary)';
        host.appendChild(canvas);

        const context = canvas.getContext('2d');
        if (!context) {
            /* No 2D context — a very old browser, or canvas disabled. Leave the
               empty element in place rather than throwing once per frame. */
            return;
        }
        /* Re-bound after the guard: TypeScript's narrowing does not reach into
           a hoisted function declaration, and resize()/draw() are both. */
        const ctx = context;
        let t = 0;

        /* Match the backing store to the CSS size so the line stays crisp on
           HiDPI displays and after a resize. */
        function resize() {
            const ratio = window.devicePixelRatio || 1;
            canvas.width = Math.max(1, Math.floor(host.clientWidth * ratio));
            canvas.height = Math.floor(100 * ratio);
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        }

        function draw() {
            const w = canvas.width / (window.devicePixelRatio || 1);
            const h = canvas.height / (window.devicePixelRatio || 1);
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = '#0366d6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let x = 0; x < w; x++) {
                const y = h / 2 + (h * 0.35) * Math.sin((x / w) * cycles * Math.PI + t);
                if (x === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.stroke();
            t += speed;
            window.requestAnimationFrame(draw);
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });
        draw();
    }

    document.querySelectorAll<HTMLElement>('[data-widget="wave-canvas"]').forEach(function (host) {
        let params: Params = {};
        if (host.dataset.params) {
            try {
                /* JSON.parse returns any; this is the trust boundary, and the
                   catch below covers anything malformed. */
                params = JSON.parse(host.dataset.params) as Params;
            } catch (_e) {
                params = {};
            }
        }
        start(host, params);
    });
})();
