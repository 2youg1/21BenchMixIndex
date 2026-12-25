# 21BenchMixIndex

The Coding Model Mixture Index combines eight coding evaluations into a reproducible MIX score. Change the weights for your workflow and inspect the measured, estimated and edited inputs behind each model.

[中文](README.md) · [Snapshot notes and sources](docs/snapshot.md) · [3D comparison](docs/spectrum.png) · [3D view](docs/immersive.png) · [Galaxy](docs/dark.png) · [Light theme](docs/light.png) · [Mobile](docs/mobile.png)

[![Coding Model Mixture Index · MIX v2](docs/english.png)](21BenchMixIndex.html)

## Open the index

Download [21BenchMixIndex.html](21BenchMixIndex.html) and open it in a browser. Select **EN** in the header. The file works offline with embedded scripts, styles, data, model marks and the Latin subset of Inter. Chinese glyphs use local fonts. No build or install is required.

For GitHub Pages hosted from the repository root, [index.html](index.html) points to the current snapshot. The date marks the snapshot build. The [daily workflow](.github/workflows/refresh.yml) checks approved releases at 21:23 UTC and rebuilds the HTML and both boards on a change or a new month. Maintainers verify new releases, effort levels and task revisions. Downloaded copies remain fixed. AA v5.1.1 updated the TB 4.1 harness; this project uses the currently published same-version scores, without assuming that all old models have been rerun.

<!-- BEGIN BOARD -->
## Main board · 2026-12-25

**31 models · 181 observations**. These 19 models have at least 6 measured inputs. Select **All models** for the full pool.

| Rank | Model | MIX v2 | Δ vs v1 (pt) | Scaled AA | Measured |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1 | GPT-6.3 Astra | 1.049 | +0.2 | 1.029 | 7/8 |
| 2 | GPT-6.2 Astra | 1.025 | +13.1 | 1.000 | 6/8 |
| 3 | Gemini 4 Neon | 1.009 | +13.8 | 0.989 | 7/8 |
| 4 | Claude Fable 5.2 | 1.000 | 0.0 | 1.000 | 7/8 |
| 5 | Gemini 4 Carbon | 0.971 | +13.2 | 0.966 | 7/8 |
| 6 | Claude Opus 5.5 | 0.942 | -2.8 | 0.950 | 8/8 |
| 7 | Gemini 4 Hydrogen | 0.931 | +15.4 | 0.869 | 6/8 |
| 8 | GPT-6.2 Sol | 0.919 | +15.8 | 0.920 | 6/8 |
| 9 | Claude Sonnet 5.5 | 0.915 | +8.0 | 0.880 | 7/8 |
| 10 | GPT-6 Astra | 0.876 | +6.8 | 0.914 | 6/8 |
| 11 | GPT-6.1 Sol | 0.819 | +9.5 | 0.879 | 6/8 |
| 12 | Gemini 4 Argon | 0.794 | +12.6 | 0.812 | 7/8 |
| 13 | Claude Fable 5.1 | 0.750 | +3.9 | 0.792 | 6/8 |
| 14 | Claude Haiku 5.5 | 0.738 | +16.5 | 0.587 | 7/8 |
| 15 | Grok 4.7 | 0.682 | +12.3 | 0.568 | 8/8 |
| 16 | Muse Spark 1.3 | 0.622 | +9.4 | 0.589 | 7/8 |
| 17 | GLM-5.3 | 0.562 | +6.6 | 0.507 | 7/8 |
| 18 | GPT-6 Luna | 0.531 | +12.3 | 0.448 | 6/8 |
| 19 | GLM-5.3 Flash | 0.387 | +1.6 | 0.446 | 6/8 |

FC 32.46% · CB 31.70% · SWE 4.51% · TB 7.73% · VCB100 10.62% · FSWE 3.72% · VCB 6.25% · PB 3.01%

Both formulas use this snapshot, recommended estimates and Claude Fable 5.2 = 1. The difference isolates the formula change. AA is a separate historical reference (v5.0.2, 2026-12-18); [archived readings](https://github.com/2youg1/21BenchMixIndex/blob/ac4f9d320cce9375b71a69213b78f36a65cb6513/data/snapshot.json).
<!-- END BOARD -->

## Release dates and raw scores

[![Model release date versus raw score](docs/releases.png)](21BenchMixIndex.html#distribution)

In Distribution, each dot pairs a release date with the RAW score computed on this snapshot. Blue marks six or more measured inputs. Orange marks lower coverage. Select a dot or use the arrow keys to inspect a model. The date links to its source. Changing the display scale leaves the points in place. Weights and imputation change the scores. Choose all releases or follow the current filters.

## How MIX v2 weights the benchmarks

One function multiplies task priority by a task privacy factor and a revision activity factor, then normalises all eight weights together. Private tasks receive a factor of 1.25 and public tasks 0.75. Each material revision has a four-month half-life. Adding models, changing prices or regrading existing answers does not count. Expand the [weight details](docs/weights.png) for the evidence and calculation.

FC and TB first use the standalone AA evaluation for the exact release and effort. The same versioned metric on the AA leaderboard or model page fills gaps. Estimates carry half weight. A missing CursorBench score redistributes its weight. See [formulas, sources and reproduction](docs/snapshot.md).

## Explore in 3D

Waves fill the window on first visit. Drag to rotate, tap to send out a ripple and double-click to reset. As you scroll, the surface flows behind the glass panels and the navigation highlight follows your position. The three pins show the highest MIX scores in the current selection. Select a pin to inspect the calculation.

[![Compare two models across eight benchmarks](docs/spectrum.png)](21BenchMixIndex.html)

- **Compare scores** — Open **Overlay models**, or select **3D spectrum** in Compare to bring your pair into the viewer. Cyan represents A and pink represents B. The first comparison highlights the largest gap between measured scores. Select a band or press the left and right arrows to see both values and the gap in percentage points. You can swap the two models or select another pair.
- **Read the curves** — Each band corresponds to a benchmark. The front markers share a 0–100% scale. The ripples behind them illustrate depth. Hollow markers and ≈ identify estimates. Gaps and dashes indicate missing or fallback inputs.
- **[Single model](docs/immersive.png)** — Switch between Waves, Halo and Galaxy. Select a metric to highlight its particles across models, then select it again to clear. Use the model menu, previous and next buttons or the optional five-second auto-tour. Particle counts and positions are illustrative.
- **Camera** — Zoom with the mouse wheel or the plus and minus controls. With the canvas focused, the arrows rotate the scene, Enter sends a ripple and Home resets the view.
- **Motion** — Pause from the header or scene controls. The browser remembers your theme, shape and pause settings. The initial theme is dark. Reduced motion starts with a still frame. Animation stops in hidden tabs. Particle density adapts to rendering speed.

## Explore

- **Index** — Press `/` to search or filter by lab and coverage. Blue bars show MIX. Use the legend to switch between scaled AA and v1. Select a model to inspect contributions, effective weights and sources.
- **[Metrics](docs/metrics.png)** — Select a percentage to edit it. Enter saves and Esc cancels. Sort by a column heading or select ↗ to open the benchmark guide. Fit details list the source and conservative floor for each estimate.
- **[Compare](docs/compare.png)** — Select two models and compare all eight inputs with a radar plot and paired bars. Select an axis or metric to see the gap in percentage points. Gaps in the outline indicate missing or fallback values.
- **Weights** — Try the maintenance, web or terminal presets, or tune all eight weights. The panel shows the three largest changes relative to the published weights. Cancel restores the prior settings.
- **[Distribution](docs/distribution.png)** — Explore MIX or Δ AA across the entire pool or the current selection. Select a bin or use the arrow keys to inspect its members.
- **Preferences** — Use the gear for normalisation, imputation, chart style, local font, size, weight and scenario date. The header switches language and theme.
- **Save and export** — Weights, edits and custom models are stored in the current browser per snapshot. CSV exports include the visible rows, release dates, settings, AA variants, missing inputs, sources and effective weights. Resetting the snapshot requires two clicks.

## Data and licensing

See [snapshot notes](docs/snapshot.md) for the sources, mapping rules and formula. The aggregation and visualisation are licensed under [CC BY-NC-SA 4.0](LICENSE). Attribute the author, use the work non-commercially and share adaptations under the same licence. Contact the author for commercial licensing.

Model marks come from [LobeHub Icons](https://github.com/lobehub/lobe-icons) (MIT). The Latin font is [Inter](https://rsms.me/inter/) (SIL OFL 1.1). Licence notices are embedded in the HTML. Benchmark data and trademarks belong to their respective publishers.

[GitHub · 2youg1](https://github.com/2youg1) · [Bilibili](https://space.bilibili.com/334394212) · [Feedback](https://github.com/2youg1/21BenchMixIndex/issues)
