# MIX v2 · 数据与计算方法

[本期主表](../README.md) · [离线页面](../21BenchMixIndex.html) · [原始数据](../data/snapshot.json) · [计分代码](../scripts/scoring.mjs) · [English overview](#english-overview)

## 如何读图

[![模型发布日期与原始分](releases.png)](../21BenchMixIndex.html#distribution)

横轴按模型发布日等距计时，纵轴是用本期数据与同一套权重算出的原始分 RAW。每个点代表一个版本。图中较早的模型也使用今天这份快照里的读数，不能据此还原其发布当天的成绩。日期来自 AA 对应型号页的 `releaseDate`，点击图中选中模型的日期可以核对。

蓝点表示至少六项实测，橙点表示覆盖不足。默认展示全部候选，可切换到当前筛选结果。点击、触摸或用左右键切换模型，Home 和 End 跳到首尾，回车查看分项。调权、改分和更改拟合策略会重算纵坐标，切换归一化只改变旁边的 MIX。未填写发布日期的自定义模型不进入散点图。

## 八项权重共用一个函数

`B` 是本版对不同开发任务的优先级。优先考虑代码库开发和真实编辑会话，因此给 FC 和 CB 较高的起点。`P` 取决于实际题目是否公开。完整题库未公开取 1.25，已公开取 0.75。公开仓库上未发布的任务可归入私有题库，公开题目即使隐藏测试仍归入公开题库。

`m` 是一次题库更新距快照的月数。每个月最多计一次，包含首次采用、新题或实质改写需求。新增模型、调价、换裁判或只改验证器不计。将更新记录按四个月的半衰期相加，近期多次换题会加分，单次更新的额外收益逐渐减小。

```text
Aᵢ = Σ 2^(−m/4)
Wᵢ = Bᵢ × Pᵢ × [0.7 + 0.8 × (1 − exp(−Aᵢ/1.5))]
wᵢ = Wᵢ / Σ Wⱼ
```

活跃度乘数从 0.7 趋近 1.5。用最大余数法把总权重分成 10,000 个基点，页面、CSV 和主表均使用这组百分比。优先级与函数参数体现本版的设计选择，未用模型排名拟合，也没有单项保底。题库公开程度和更新月份的证据见 [benchmarks.json](../data/benchmarks.json)。

### 2026-12-16 算例

| 指标与成绩来源 | 取值 | B | 题库 | 2026 年计入月份 | 发布权重 | 实测模型 |
| --- | --- | ---: | --- | --- | ---: | ---: |
| [FC · FrontierCode-AA 2.0](https://artificialanalysis.ai/evaluations/frontiercode-2-0) | AA 单项 | 27 | 私有 | 10、11 | 32.46% | 31 |
| [CB · CursorBench 4.1](https://cursor.com/cursorbench) | 同版本各档最高分 | 24 | 私有 | 3、5、7、9、11 | 31.70% | 17 |
| [SWE · SWE-Atlas-QnA-AA](https://artificialanalysis.ai/agents/coding-agents) | 指定代理配置的平均得分 | 9 | 公开 | 5 | 4.51% | 31 |
| [TB · Terminal-Bench 4.1](https://artificialanalysis.ai/evaluations/terminalbench-4-1) | AA 单项 | 11 | 公开 | 5、8、9 | 7.73% | 31 |
| [VCB100 · VCB 1–100 v1.1](https://www.vals.ai/benchmarks/vcb-1-100-v1-1) | 迭代需求准确率 | 9 | 私有 | 9、11 | 10.62% | 9 |
| [FSWE · FrontierSWE v2](https://www.frontierswe.com/) | Proximus，34 题 mean@5 | 6 | 公开 | 4、9 | 3.72% | 16 |
| [VCB · Vibe Code Bench v1.1.1](https://www.vals.ai/benchmarks/vibe-code-v1-1-1) | OpenHands 从零构建应用得分 | 8 | 私有 | 2 | 6.25% | 31 |
| [PB · ProgramBench](https://www.vals.ai/benchmarks/programbench) | 全部测试通过的任务比例 | 6 | 公开 | 5 | 3.01% | 15 |

[AA 方法与变更记录](https://artificialanalysis.ai/methodology/coding-agents-benchmarking)中的 TB 4.1 沿用原题，VCB 1.1.1 对旧应用重判，两项均未增加 11 月的换题记录。另见 [VCB 1–100 初版](https://www.vals.ai/benchmarks/vcb-1-100)、[FrontierSWE 更新说明](https://www.frontierswe.com/blog)和 [ProgramBench 公开题库](https://github.com/facebookresearch/ProgramBench)。

## 从分项算到总分

每项读数 `X` 取 0–1。`Q` 决定一项数据在当前模型的权重。默认主表要求至少六项实测，覆盖率在拟合之前计算。每个模型的有效权重随缺失项变化，点开模型可查看实际占比和对 RAW 的贡献。

| 输入状态 | X | Q |
| --- | --- | ---: |
| 实测，包括真实零分 | 发布值 | 1 |
| 个人试算时手动填写 | 手填值 | 1 |
| VCB100、FSWE 或 PB 拟合 | 参考模型的实测值或保守下限 | 0.5 |
| 缺少 CB | 权重按比例转移给其余有效项 | 0 |
| 除 CB 外无拟合或选择按零计 | 0 | 1 |

```text
RAW  = Σ(wᵢ × Qᵢ × Xᵢ) / Σ(wᵢ × Qᵢ)
MIX  = RAW / RAW(Claude Fable 5.2)
AA′  = AA / AA(Claude Fable 5.2)
Δ AA = 100 × (MIX − AA′)
```

分母为零时 RAW 记 0。VCB100、FSWE、PB 的预设下限分别为 19.83%、4.10%、0%。AA Intelligence Index v5.0.2 只用于历史对照。自上游切换到 v5.1.1 后，全部 31 项综合分固定为 2026-12-18 的已发布值（[冻结读数](../data/aa-reference.json)）；不使用新版综合分或将 N/A 记为零。迁移综合分版本需单独核实。页面也能将两列分别除以各自最高分，或直接显示 RAW 与 AA/100。各项差值均在显示舍入前计算。

### 如何核实 AA 和相近型号

- FC、TB 优先查独立评测页。单项页没有对应档位时，按同一版本与推理档位查 [AA 模型榜](https://artificialanalysis.ai/leaderboards/models) 的 `frontiercode-2-0`、`terminalbench-4-1`，再查具体型号页的 `frontiercode20`（兼容旧字段 `frontierCode20`）、`terminalBench41`。上游 v5.1.1 的 [方法记录](https://artificialanalysis.ai/methodology/intelligence-benchmarking#version-history) 显示 TB 4.1 更新至 mini-swe-agent 3.1.0（含上下文压缩）；本项目继续收录 AA 当前同名、同版本的独立评测读数，不声称每个型号都已按新 harness 重跑。2026-12-16 这两项各有 18 条来自单项页、3 条来自榜单、10 条来自型号页。每条记录的 `sources` 保存最终出处。
- SWE 采用 [AA 编码代理榜](https://artificialanalysis.ai/agents/coding-agents)中指定代理的 `swe-atlas-qna` 子项。代理跑出的 FC、TB 不补入单项。不同评测的框架、推理预算和判分方法仍有差异。
- CursorBench 4.1 当前表将 Gemini 4 Neon、Carbon、Hydrogen、Argon 改显示为 Gemini Neon、Carbon、Hydrogen、Argon；四组最高分与旧表分别对应 65.4%、61.5%、61.4%、56.5%。只映射这四个名称，冲突即停止发布，不泛化至未来版本。
- Kimi K3.1 Pro 的原 MAX 档读数现标为 `Kimi K3.1 Pro (max)`（原 FC 25.45%、SWE 56.72% 与新标签一致；[型号页](https://artificialanalysis.ai/models/kimi-k3-1-pro) 新增 high 档，没有 FC/TB 读数）。不使用 high 档做回退。
- [模型清单](../data/catalog.json)区分版本、档位、代理、发布日期和拟合参考。不同后缀的成绩只在明确列为参考时用于估计。没有匹配的成绩记 `null`，实测零分保留为 `0`。

**DeepSeek V4.1 Flash 1214** 在 2026-12-16 有四项实测，FC 28.40%、SWE 63.44%、TB 53.03%、VCB 72.93%。[AA 型号页](https://artificialanalysis.ai/models/deepseek-v4-1-flash)给出的通用指数为 40.642。[VALS 的 1214](https://www.vals.ai/models/deepseek_deepseek-v4.1-flash-1214) 与 [1017](https://www.vals.ai/models/deepseek_deepseek-v4.1-flash-1017)、[无后缀版本](https://www.vals.ai/models/deepseek_deepseek-v4.1-flash)分开处理。

本例中 CB 缺失，VCB100、FSWE、PB 的参考值分别为 26.15%、14.80%、0.50%。有效权重归一前总计 59.625 个百分点。由此算得 RAW 0.375824，除以 Fable 5.2 的 0.554189 得到 MIX 0.678。选择「全部模型」可以查看这一行。

### 同一批数据比较新旧公式

```text
BASE₁ = 0.35 FC + 0.20 CB + 0.15 SWE + 0.15 TB + 0.10 VCB100 + 0.05 FSWE
RAW₁  = BASE₁ × (0.8 + 0.10 VCB + PB)
Δ v1  = 100 × (MIX₂ − MIX₁)
```

v1 在缺少 CB 时用 0.5 FC + 0.25 TB + 0.25 FSWE，拟合值按全权计入。两版使用同一批读数、同一拟合选项和各自的 Fable 分母，差值只表示计算方法造成的变化。

2026-12-16 共 31 个模型和 248 个分项，其中 181 个实测、14 个 CB 回退、53 个拟合。19 个模型进入主表。推荐拟合下前三名为 GPT-6.3 Astra、GPT-6.2 Astra、Gemini 4 Neon。改用保守下限后，第二、第三名对调。比较接近的模型时应同时核对覆盖率与拟合策略。

## 复算与自动更新

浏览 [HTML](../21BenchMixIndex.html) 无需网络。维护数据需要 Node.js 22 或更高版本及 curl，无需安装 npm 依赖。在仓库根目录运行以下命令。

```sh
# 联网读取各榜并重建页面和主表
node scripts/refresh.mjs

# 只用仓库内的数据重新生成
node scripts/build.mjs

# 检查生成文件并运行离线测试
node scripts/build.mjs --check
node --test tests/*.test.mjs
```

[GitHub Actions](../.github/workflows/refresh.yml) 在默认分支每天 21:23 UTC（次日北京时间 05:23）计划执行，也支持手动运行。读数、来源或拟合参考变化，以及进入新月份时会更新快照。快照日期按日本时间记录。同月无变化时保留原日期。拉取请求只执行校验。自动提交需要仓库允许工作流写入默认分支。

- 新实测会替代旧拟合，达到六项即进入主表。新型号、代理映射与实质换题记录由维护者核对后写入清单。网页个人试算不会回写仓库。
- 如果检测到版本标识变化、已有成绩消失、冲突或越界，脚本停止发布并在日志提示检查。上游网页结构变化时应先核对 [解析代码](../scripts/sources.mjs)。
- 如需导出完整快照，恢复默认设置，选择「全部模型」并导出 CSV。`~` 表示拟合，`FALLBACK` 表示 CB 回退，`Missing_keys` 记录拟合前的缺项。CSV 还包含发布时间、来源、有效权重和 v1 对照结果。

## English overview

The scatter plot shows the release date reported by AA and the pre-normalisation score under one common snapshot. Each dot is a model release. Select a point to inspect its inputs and sources. Changing the display scale leaves RAW unchanged.

MIX v2 multiplies task priority by a private or public task factor (1.25 or 0.75) and a bounded activity factor. Distinct months with new or materially revised tasks have a four-month half-life. Estimates receive half weight. A missing CursorBench score redistributes its share across the remaining inputs. The main board requires six observed scores. AA Intelligence v5.0.2 is a frozen historical reference from 2026-12-18. It is kept separate from live v5.1.1 and from the refreshed standalone FC/TB measurements.

FC and TB prioritise standalone AA evaluations, then the exact version and effort on the AA leaderboard or model page. SWE uses the named coding agent. The scheduled workflow refreshes approved coding measurements daily and recalculates weights each month. New releases and task revisions require a catalog review. The dated example above records the first v2 snapshot. See the [English board](../README.en.md) for current results.
