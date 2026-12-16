# 21BenchMixIndex

The Coding Model Mixture Index combines eight coding evaluations into a reproducible MIX score. Change the weights for your workflow and inspect the measured, estimated and edited inputs behind each model.

[中文](README.md) · [Snapshot notes and sources](docs/snapshot.md) · [3D comparison](docs/spectrum.png) · [3D view](docs/immersive.png) · [Galaxy](docs/dark.png) · [Light theme](docs/light.png) · [Mobile](docs/mobile.png)

[![Coding Model Mixture Index · MIX v2](docs/english.png)](21BenchMixIndex.html)

## Open the index

Download [21BenchMixIndex.html](21BenchMixIndex.html) and open it in a browser. Select **EN** in the header. The file works offline with embedded scripts, styles, data, model marks and the Latin subset of Inter. Chinese glyphs use local fonts. No build or install is required.

For GitHub Pages hosted from the repository root, [index.html](index.html) points to the current snapshot. The HTML metadata field `release-date` gives the date the results were checked. Each provider has its own update schedule.

<!-- BEGIN BOARD -->
## Main board · 2026-12-16

**31 models · 181 observations**. These 19 models have at least 6 measured inputs. Select **All models** for the full pool.

| Rank | Model | MIX v2 | Δ vs v1 (pt) | Scaled AA | Measured |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | GPT-6.3 Astra | 1.050 | +0.1 | 1.029 | 7/8 |
| 2 | GPT-6.2 Astra | 1.026 | +13.0 | 1.000 | 6/8 |
| 3 | Gemini 4 Neon | 1.010 | +13.7 | 0.989 | 7/8 |
| 4 | Claude Fable 5.2 | 1.000 | 0.0 | 1.000 | 7/8 |
| 5 | Gemini 4 Carbon | 0.971 | +13.2 | 0.966 | 7/8 |
| 6 | Claude Opus 5.5 | 0.943 | -2.8 | 0.950 | 8/8 |
| 7 | Gemini 4 Hydrogen | 0.930 | +15.4 | 0.869 | 6/8 |
| 8 | GPT-6.2 Sol | 0.920 | +15.7 | 0.920 | 6/8 |
| 9 | Claude Sonnet 5.5 | 0.914 | +8.1 | 0.880 | 7/8 |
| 10 | GPT-6 Astra | 0.877 | +6.7 | 0.914 | 6/8 |
| 11 | GPT-6.1 Sol | 0.819 | +9.5 | 0.879 | 6/8 |
| 12 | Gemini 4 Argon | 0.795 | +12.6 | 0.812 | 7/8 |
| 13 | Claude Fable 5.1 | 0.750 | +3.9 | 0.792 | 6/8 |
| 14 | Claude Haiku 5.5 | 0.737 | +16.5 | 0.587 | 7/8 |
| 15 | Grok 4.7 | 0.681 | +12.3 | 0.568 | 8/8 |
| 16 | Muse Spark 1.3 | 0.623 | +9.3 | 0.589 | 7/8 |
| 17 | GLM-5.3 | 0.562 | +6.6 | 0.507 | 7/8 |
| 18 | GPT-6 Luna | 0.532 | +12.3 | 0.448 | 6/8 |
| 19 | GLM-5.3 Flash | 0.387 | +1.6 | 0.446 | 6/8 |

FC 32.46% · CB 31.70% · SWE 4.51% · TB 7.73% · VCB100 10.62% · FSWE 3.72% · VCB 6.25% · PB 3.01%

Both formulas use this snapshot, recommended estimates and Claude Fable 5.2 = 1. The difference isolates the formula change. AA is a separate reference.
<!-- END BOARD -->

## Explore in 3D

Waves fill the window on first visit. Drag to rotate, tap to send out a ripple and double-click to reset. As you scroll, the surface flows behind the glass panels and the navigation highlight follows your position. The three pins show the highest MIX scores in the current selection. Select a pin to inspect the calculation.

[![Compare two models across eight benchmarks](docs/spectrum.png)](21BenchMixIndex.html)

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
