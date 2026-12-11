# 2026.12.12 数据记录 · Snapshot notes

核对时间为 2026-12-12 04:46–04:49 JST（2026-12-11 19:46–19:49 UTC）。日期表示抓取与核对时间，原始评测的发布时间各不相同。页面离线计算，不自动跟踪上游。

The data was checked on December 12 in Japan. The HTML contains a fixed snapshot. Provider pages can change after publication.

## 计分 · Calculation

Each input is a fraction in [0, 1]. The original coefficients and anchor are unchanged.

```text
BASE = 0.35 FC + 0.20 CB + 0.15 SWE + 0.15 TB + 0.10 VCB100 + 0.05 FSWE
MULT = 0.8 + 0.10 VCB + PB
RAW  = BASE × MULT
MIX  = RAW / RAW(Claude Fable 5.2)
AA′  = AA / AA(Claude Fable 5.2)
Δ AA = 100 × (MIX − AA′)
```

- **170 / 232** 个分项有实测值。其余 62 项中，13 项 CB 触发回退，49 项提供了带来源的拟合建议。29 个 AA 对照分独立于八项输入。
- **18 / 29** 个模型至少六项实测，默认进入主表。其中 Claude Opus 5.5 和 Grok 4.7 八项均有实测。缺测数量在拟合之前计算。
- **CB** 缺失时将对应权重按 2∶1∶1 转给 FC、TB 和 FSWE。PB、VCB100、FSWE 采用同系列、邻近档或下限估计。保守下限沿用 0%、19.83% 和 4.1%。可切换为按零计或手动输入。
- **显示精度**　页面用未舍入的 MIX 和同尺度 AA 计算差值，两列各显示三位小数。显示相同不代表原始数值相同。例如 GPT-6.2 Astra 的 AA 为 62.189，除以 62.217 后显示为 1.000。
- **试算**　仓库维护、Web 开发、终端任务是可修改的示例权重。变化量比较同一数据、同一拟合与归一化设置下个人权重和原版权重的结果。预设不改变发布读数。

## 评测来源 · Sources

| 输入 / Input | 来源 / Source | 采用口径 / Selection |
| --- | --- | --- |
| FC · SWE · TB | [AA Coding Agent v2.1](https://artificialanalysis.ai/agents/coding-agents) · [Method](https://artificialanalysis.ai/methodology/coding-agents-benchmarking) | Mean reward for FrontierCode-AA 2.0, SWE-Atlas-QnA-AA and Terminal-Bench 4.1 in the same agent run configuration. Rounded to four decimals. |
| CB | [CursorBench 4.1](https://cursor.com/cursorbench) | Highest listed effort score for each release. One decimal in percent. |
| VCB100 | [VALS VCB 1–100 v1.1](https://www.vals.ai/benchmarks/vcb-1-100-v1-1) | Accuracy for extending an existing app. |
| FSWE | [FrontierSWE v2](https://www.frontierswe.com/) · [Changes](https://www.frontierswe.com/changelog) | All models, Proximus, mean@5 across 34 tasks. One decimal in percent. |
| VCB | [VALS Vibe Code Bench v1.1.1](https://www.vals.ai/benchmarks/vibe-code-v1-1-1) | OpenHands, score for building an app from scratch. |
| PB | [VALS ProgramBench](https://www.vals.ai/benchmarks/programbench) | Accuracy, fully resolved tasks. All VALS scores use two decimals in percent. |
| AA | [AA Intelligence v5.0.2](https://artificialanalysis.ai/leaderboards/models) · [Method](https://artificialanalysis.ai/methodology/intelligence-benchmarking) | Same effort as the selected AA coding run where available. Three decimals on the 0–100 scale. Used only for comparison. |

[Terminal-Bench](https://www.tbench.ai/) 的独立榜单仅用于了解任务。TB 分项来自 AA 的三次尝试平均值。不同评测方的代理框架和推理预算不完全一致。

AA 的当前榜单会隐藏部分历史型号。下列对照值来自对应的 AA 模型页，均使用 v5.0.2。

| AA model page | AA | AA model page | AA |
| --- | ---: | --- | ---: |
| [Fable 5.1](https://artificialanalysis.ai/models/claude-fable-5-1) | 49.278 | [GPT-6 Astra](https://artificialanalysis.ai/models/gpt-6-astra) | 56.854 |
| [GPT-6.1 Sol](https://artificialanalysis.ai/models/gpt-6-1-sol) | 54.659 | [GLM-5.3](https://artificialanalysis.ai/models/glm-5-3) | 31.552 |
| [Muse Ember](https://artificialanalysis.ai/models/muse-ember) | 36.092 | [Muse Spark 1.3](https://artificialanalysis.ai/models/muse-spark-1-3) | 36.617 |
| [Step 5 Preview](https://artificialanalysis.ai/models/step-5-preview) | 28.516 | [Qwen3.8 Max 0902](https://artificialanalysis.ai/models/qwen3-8-max) | 33.686 |

## 本期变化 · Release notes

1. **模型池**　保留原有 25 个模型的 AA Coding Agent 配置。新增 GPT-6.1 Sol、GPT-6.1 Terra、GLM-5.3 Flash 和 Muse Ember 1.1。Claude Fable 5.2 继续使用 Claude Code xhigh。每个模型的配置可在详情页和 CSV 中核对。
2. **VCB**　VALS 在 11 月 23 日发布 v1.1.1，对原有应用重新评分，改为所有 UI 子步骤全部通过，并增加失败复核。12 月 9 日的榜单覆盖全部 29 个候选。跨版本差值包含判分变化。
3. **实测补齐**　GPT-6.2 Astra、GPT-6.2 Sol 和 GPT-6 Luna 增加 CB 实测。Gemini 4 Neon 增加 VCB100 和 FSWE，Muse Wonder 增加 FSWE。对于缺少 PB 的 Gemini 4 型号，参考同系列 Argon 的 2.50%。
4. **型号匹配**　Wonder Full 与 Wonder 分开处理。PB 只有 Wonder Full 的 0.50% 可核对，Wonder 按同族拟合。DeepSeek V4.1 Flash 1017 和 Qwen3.8 Max 0902 未匹配到同版本 PB，未标版本的 0.50% 和 0.00% 仅用于拟合。零分与缺测分开记录。
5. **暂未计分**　GPT-6.3 Astra 的 VALS VCB、VCB100 和 PB 分别为 85.22%、49.28% 和 18.50%。本次核对时缺少 AA Coding Agent 的 FC、SWE 和 TB，未混用其他版本的成绩。

The pool includes 29 releases with the three AA coding components and an OpenHands VCB result. Of 232 inputs, 170 are observed, 13 use CB weight redistribution and 49 have documented estimates. The default board needs at least six observations. VCB v1.1.1 regraded existing apps, so a score change across snapshots may reflect the grader. Scores borrowed across model versions are estimates. GPT-6.3 Astra is pending its three AA coding results.

## 复算 · Reproduction

在 [HTML](../21BenchMixIndex261212.html) 中查找 `INITIAL_MODELS`。每行对应一个模型，`metrics` 保存原始分项，缺测为 `null`，`suggest` 保存推荐值、下限和来源。用未改分的浏览器打开文件，选「全部模型」再导出 CSV，即可取得完整候选池的试算结果。CSV 中 `~` 表示拟合，`FALLBACK` 表示 CB 权重转移，`Missing_keys` 记录缺测的原始字段。

Search for `INITIAL_MODELS` in the HTML for the original measurements, effort labels and fit sources. Select **All models** in a fresh browser profile and export CSV to reproduce all results. A tilde means estimated. FALLBACK indicates CB redistribution. Missing_keys lists gaps before estimation.
