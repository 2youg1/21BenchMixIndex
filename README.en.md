# 21BenchMixIndex

The Coding Model Mixture Index combines eight coding evaluations into a reproducible MIX score. Change the weights for your workflow and inspect the measured, estimated and edited inputs behind each model.

[中文](README.md) · [Snapshot notes and sources](docs/snapshot.md) · [3D comparison](docs/spectrum.png) · [3D view](docs/immersive.png) · [Galaxy](docs/dark.png) · [Light theme](docs/light.png) · [Mobile](docs/mobile.png)

[![Coding Model Mixture Index, December 12, 2026](docs/english.png)](21BenchMixIndex261212.html)

## Open the index

Download [21BenchMixIndex261212.html](21BenchMixIndex261212.html) and open it in a browser. Select **EN** in the header. The file works offline with embedded scripts, styles, data, model marks and the Latin subset of Inter. Chinese glyphs use local fonts. No build or install is required.

For GitHub Pages hosted from the repository root, [index.html](index.html) points to the current snapshot. The HTML metadata field `release-date` gives the date the results were checked. Each provider has its own update schedule.

## December 12, 2026 snapshot

The pool covers **29 models and 170 measured inputs**. The default view includes 18 models missing at most two inputs. Select **All models** to include the reference pool.

| Model | MIX | Scaled AA | Measured |
| --- | ---: | ---: | ---: |
| Claude Fable 5.2 | 1.000 | 1.000 | 7/8 |
| Claude Opus 5.5 | 0.951 | 0.950 | 8/8 |
| GPT-6.2 Astra | 0.857 | 1.000 | 6/8 |
| Gemini 4 Neon | 0.850 | 0.989 | 7/8 |

These results use the original weights, recommended estimates and the Claude Fable 5.2 anchor. VCB now uses v1.1.1 and AA Intelligence uses v5.0.2. Changes across snapshots can reflect grading revisions and coverage.

## Explore in 3D

Waves fill the window on first visit. Drag to rotate, tap to send out a ripple and double-click to reset. As you scroll, the surface flows behind the glass panels and the navigation highlight follows your position. The three pins show the highest MIX scores in the current selection. Select a pin to inspect the calculation.

[![Compare two models across eight benchmarks](docs/spectrum.png)](21BenchMixIndex261212.html)

- **Compare scores** — Open **Overlay models**, or select **3D spectrum** in Compare to bring your pair into the viewer. Cyan represents A and pink represents B. The first comparison highlights the largest gap between measured scores. Select a band or press the left and right arrows to see both values and the gap in percentage points. You can swap the two models or select another pair.
- **Read the curves** — Each band corresponds to a benchmark. The front markers share a 0–100% scale. The ripples behind them illustrate depth. Hollow markers and ≈ identify estimates. Gaps and dashes indicate missing or fallback inputs.
- **[Single model](docs/immersive.png)** — Switch between Waves, Halo and Galaxy. Select a metric to highlight its particles across models, then select it again to clear. Use the model menu, previous and next buttons or the optional five-second auto-tour. Particle counts and positions are illustrative.
- **Camera** — Zoom with the mouse wheel or the plus and minus controls. With the canvas focused, the arrows rotate the scene, Enter sends a ripple and Home resets the view.
- **Motion** — Pause from the header or scene controls. The browser remembers your theme, shape and pause settings. The initial theme is dark. Reduced motion starts with a still frame. Animation stops in hidden tabs. Particle density adapts to rendering speed.

## Explore

- **Index** — Press `/` to search or filter by lab and coverage. Blue bars show MIX. Orange markers show scaled AA and can be hidden using the legend. Select a model row to inspect the calculation.
- **[Metrics](docs/metrics.png)** — Select a percentage to edit it. Enter saves and Esc cancels. Column headings link to the benchmark guide. Fit details list the source and conservative floor for each estimate.
- **[Compare](docs/compare.png)** — Select two models and compare all eight inputs with a radar plot and paired bars. Select an axis or metric to see the gap in percentage points. Gaps in the outline indicate missing or fallback values.
- **Weights** — Try the maintenance, web or terminal presets, or tune six weights and two multiplier coefficients. The panel shows the three largest changes relative to the original weights. Cancel restores the prior settings.
- **[Distribution](docs/distribution.png)** — Explore MIX or Δ AA across the entire pool or the current selection. Select a bin or use the arrow keys to inspect its members.
- **Preferences** — Use the gear for normalisation, imputation, chart style, local font, size, weight and scenario date. The header switches language and theme.
- **Save and export** — Weights, edits and custom models are stored in the current browser per snapshot. CSV exports include the visible rows, settings, AA variants and missing inputs. Resetting the snapshot requires two clicks.

## Data and licensing

See [snapshot notes](docs/snapshot.md) for the sources, mapping rules and formula. The aggregation and visualisation are licensed under [CC BY-NC-SA 4.0](LICENSE). Attribute the author, use the work non-commercially and share adaptations under the same licence. Contact the author for commercial licensing.

Model marks come from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT). The Latin font is [Inter](https://rsms.me/inter/) (SIL OFL 1.1). Licence notices are embedded in the HTML. Benchmark data and trademarks belong to their respective publishers.

[GitHub · 2youg1](https://github.com/2youg1) · [Bilibili](https://space.bilibili.com/334394212) · [Feedback](https://github.com/2youg1/21BenchMixIndex/issues)
