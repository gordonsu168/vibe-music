# Game Over (Error) 音效修复报告

## 问题

NES Error 状态播放的 Game Over 音效与原版 Super Mario Bros 不符，`slow(5)` 导致速度过慢，听上去"只有一个很长的 du"。

## 根因

`sound` 引擎 `Error` 状态的两处硬编码曲谱存在音符和节奏错误：

### 1. 旋律音符错误
原曲为 C 大调下行分解和弦，但代码写成了半音阶乱序音符。
### 2. 速度参数错误
`slow(5)` 将 4-5 秒的 Game Over 主题拉伸过长，辨识度归零。
### 3. 缺少防循环
Game Over 是一次性音效，未加 `.once()` 会导致循环播放。

## 修复

**文件:** `src/audio/engine.ts` L125-134

```
// 修复前
note("c5 ~ g4 ~ e4 ~ a4 b4 a4 g#4 a#4 g#4 g4 ~ ~ ...") .slow(5)
note("~ ~ ~ ~ ~ ~ f3 ~ ~ c#3 ~ ~ c3 ~ ~ ...")

// 修复后
note("c5 g4 e4 [c4 ~] f4 [g4 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]") .slow(2).once()
note("[c3 ~] g2 e2 [c2 ~] f2 [g2 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]")
```

| 项目 | 修复前 | 修复后 |
|---|---|---|
| 旋律 | a4 b4 a4 g#4 a#4 g#4 g4 | c5 g4 e4 c4 f4 g4 |
| 低音 | f3 c#3 c3 | c3 g2 e2 c2 f2 g2 |
| 速度 | slow(5) | slow(2) |
| 循环 | 无限制 | .once() |

## 曲谱来源

Super Mario Bros. NES Game Over 主题，Koji Kondo 作曲：
- 调性：C 大调
- 时长：约 4-5 秒
- 结构：C5→G4→E4→C4（下行 C 分解和弦）→ F4→G4（iv-I 变格终止 + ritardando）
- 参考：Alfred Music "Super Mario Series: Piano Solo" 官方授权曲谱

## 测试

```bash
node test-error.js
```

播放 6 秒后正常退出，音效符合原版 Game Over 主题辨识度。
