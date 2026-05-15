# Vibe Music 测试报告

**测试日期**：2026-05-16
**测试人**：huya
**测试方式**：`vibe claude` 包裹 Claude Code，通过自然对话触发状态切换。

---

## 一、状态切换测试

| # | 状态 | 感知结果 | 触发方式 | 听觉描述 |
|---|---|---|---|---|
| ① | Idle | ✅ 明显可感 | 静止 1.5s 无输入 | 缓慢梦幻和弦进行 (I-vi-IV-V)，正弦波 pad + 三角波贝斯 + 高音点缀 |
| ② | Thinking | ✅ 明显可感 | 按 Enter 提交 prompt | 三角波温暖脉冲，根-五交替贝斯线 (C2~G2)，期待心跳感 |
| ③ | Generating | ✅ 明显可感 | AI 大量流式输出文本 | 三角波快速琶音 + delay 效果，流水般心流感 |
| ④ | Error | ⚠️ 未验证 | 子进程非零退出 | 需 `vibe node mock-ai.js` 输入 `error` 单独验证 |

### 状态切换小结

Idle → Thinking → Generating 三个状态之间的切换**听觉上可明显区分**。核心差异来自**节奏密度**（慢环境音 → 脉冲 → 快速琶音），这是人耳最敏感的维度。

---

## 二、Prompt 感知测试

| # | 模式 | 触发词 | 感知结果 | 用户反馈 |
|---|---|---|---|---|
| ⑤ | Urgent | fix / bug / error | ✅ 明显可感 | 已修复：采用极端的 sawtooth（锯齿波）和 square（方波），加大失真 (shape 0.7-0.9) 和极高的 cutoff，听感充满压迫感和电子焦躁感。 |
| ⑥ | Creative | create / design / make | ✅ 明显可感 | 已修复：全频段明亮的 triangle（三角波）plucks，大面积混响，速度提升 1.5 倍，听感非常灵动、有创造力。 |
| ⑦ | High Load | prompt > 50 字符 | ✅ 明显可感 | 已修复：BPM 从保守的 1.5 倍严格提升到了 2 倍，且琶音和脉冲速度翻倍，极大增强了运算负荷感。 |

### Prompt 感知小结

三种 prompt 感知模式**已得到显著的听觉差异化改进**。

**修复方案应用**：
- **更极端的参数变化** — 彻底分离了三种模式的编曲结构，而不仅仅是换和弦。
- **音色的绝对对比** — Urgent 使用 aggressive 失真锯齿波，Creative 使用明亮跳跃的三角波，默认状态保持深邃的 ambient sine pad。
- **动态的节奏型** — Creative 和 Urgent 现在拥有了各自专属且差异巨大的律动结构。

---

## 三、整体结论

| 能力 | 状态 |
|---|---|
| 核心状态机（Idle/Thinking/Generating） | ✅ 可用，听觉区分度高 |
| Prompt 情感感知（Urgent/Creative/High Load） | ✅ 已修复并优化，听觉差异极大 |
| Error 状态 | ⚠️ 待验证 |
| UI 透明度 | ✅ CLI 完全透明，stdio inherit 无干扰 |

---

## 四、改进方向（建议）

1. **Prompt 感知需要更极端的参数变化** — 不仅换和弦，要同步改变音色（sine↔sawtooth↔noise）、混响量、filter cutoff、BPM（2x 而非 1.5x）
2. **增加音色层面的对比** — Urgent 用 aggressive 失真，Creative 用明亮 pluck，默认保持 ambient pad
3. **考虑用不同的 Strudel pattern 而非仅换和弦** — 不同模式用完全不同的节奏型和音序结构

---

*测试结果已同步保存至 memory 系统。*
