/* damped-sinusoid — Plotly chart with a frequency slider.
 *
 * Mounted by {% include widget.html name="damped-sinusoid" %}.
 * The host page must set `plotly: true` in its front matter so the layout loads
 * Plotly once; this file never loads it itself.
 */

(function () {
    'use strict';

    /** Shape of the JSON in `data-params`, set from `widget.html`. */
    interface Params {
        decay?: number;
    }

    function build(el: HTMLElement, params: Params) {
        const decay = params.decay || 0.3;
        const x: number[] = [];
        for (let i = 0; i <= 200; i++) {
            x.push(i * 0.05);
        }

        function amplitude(freq: number) {
            return x.map(function (t) {
                return Math.sin(2 * Math.PI * freq * t) * Math.exp(-decay * t);
            });
        }

        const steps = [];
        for (let f = 0.5; f <= 3.0; f += 0.25) {
            const freq = parseFloat(f.toFixed(2));
            steps.push({
                label: freq.toFixed(2),
                method: 'update',
                args: [
                    { y: [amplitude(freq)] },
                    { title: { text: 'Damped sinusoid — frequency ' + freq.toFixed(2) + ' Hz' } },
                ],
            });
        }

        Plotly.newPlot(el, [{
            x: x,
            y: amplitude(1.0),
            mode: 'lines',
            line: { color: '#0366d6', width: 2 },
            name: 'freq=1.0',
        }], {
            title: { text: 'Damped sinusoid — frequency 1.0 Hz' },
            xaxis: { title: 'Time (s)' },
            yaxis: { title: 'Amplitude' },
            margin: { t: 50, l: 55, r: 20, b: 50 },
            sliders: [{
                pad: { t: 30 },
                currentvalue: { prefix: 'Frequency: ', suffix: ' Hz' },
                steps: steps,
            }],
        });
    }

    function mount() {
        document.querySelectorAll<HTMLElement>('[data-widget="damped-sinusoid"]').forEach(function (el) {
            let params: Params = {};
            if (el.dataset.params) {
                try {
                    /* JSON.parse returns any; this is the trust boundary, and
                       the catch below covers anything malformed. */
                    params = JSON.parse(el.dataset.params) as Params;
                } catch (_e) {
                    params = {};
                }
            }
            build(el, params);
        });
    }

    /* Plotly is deferred too, so it may not be parsed yet when this runs. */
    if (typeof Plotly === 'undefined') {
        window.addEventListener('load', mount);
    } else {
        mount();
    }
})();
