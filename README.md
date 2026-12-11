# GUI-AI-Mini-Games · 儿童小游戏合集

用 AI 辅助开发的一系列 **3～6 岁幼儿网页小游戏**。零依赖、零构建，双击即可在浏览器运行，支持电脑与平板（鼠标 + 触屏拖拽）。

---

## 👋 给接手的人

如果你第一次打开这个仓库，按下面六步走，20 分钟能建立完整认知。

### 1. 先搞清这是什么

**给 3～6 岁孩子的网页小游戏合集**，目标是训练思维而非打发时间：形状匹配、分类归类、
规律归纳、数感、因果推理、创造力、情绪认知。

全程正向鼓励是**产品底线**：**没有任何负反馈**——不扣分、不显示「错了」、放错安静回位、
无广告、无倒计时、无排行榜、无失败态。

目前**只有一个产品目录** `games/vehicle-puzzle/`：

- **拼拼乐大厅**（`games/vehicle-puzzle/index.html`）—— 主产品，活跃开发。
  **57 个关卡、9 个分组、6 种玩法**（每组至少 6 关；含从老游戏迁入的 7 个载具关卡）。
- **legacy/**（`games/vehicle-puzzle/legacy/`）—— 早期单文件版「交通工具拼拼乐」，**已冻结**。
  它的 7 个载具关卡已迁入大厅成为「交通工具」分组，这里只保留原始单文件与设计稿作为存档。

### 2. 跑起来看

```bash
# 方式一：双击仓库根目录的 index.html（门户，只有「拼拼乐大厅」一个入口）
# 方式二（推荐，能听到声音）：起个本地服务
py -3 -m http.server 8767 --bind 127.0.0.1
# 然后浏览器打开 http://127.0.0.1:8767/games/vehicle-puzzle/index.html
```

**调试直达某关**（省得一层层点）——在 URL 后加 hash：

```
games/vehicle-puzzle/index.html#machine-gear     # 齿轮传动
games/vehicle-puzzle/index.html#pattern-abab      # 找规律
games/vehicle-puzzle/index.html#emotion-rain      # 情绪配对
```

全量清单见 `games/vehicle-puzzle/README.md`。

### 3. 跑一次回归，确认环境正常

```bash
py -3 -m http.server 8767 --bind 127.0.0.1     # 另开一个终端
node tests/cdp_test.js http://127.0.0.1:8767
```

期望输出结尾是 **`57/57 通过`** 且 `JS 错误: 无`。
这是无头 Chrome + CDP 做**真实指针拖拽**的交互测试（不是调内部函数绕过交互）。
跑不起来先读 `tests/README.md`——里面写了 node/Chrome 的前置要求和四条坑。

> 如果这一步过不了，**先别改代码**。回归失败时它会告诉你是哪一块坏了。

### 4. 改代码前，先知道该动哪里

| 你想做的事 | 动哪里 | 大概工作量 |
| --- | --- | --- |
| 加一个关卡 | `levels/*.js` 加一条 JSON 数据 → 跑 `py -3 tools/gen_audio.py` | 10 分钟 |
| 加一种玩法 | `packs/` 加一个机制包 → 复用 `shared/` 的拖拽/音频/零件 | 半天 |
| 加一种图形素材 | `shared/parts.js` 拼图元，或 `shared/art.js` 加复合图形 | 30 分钟 |
| 改引擎行为 | `shared/core.js`（页面/存储/语言）、`shared/drag.js`（拖拽判定） | 看代码 |
| 加一种思维玩法（机制） | 参考 `docs/拼装游戏拓展分析与规划.md` 的 M1~M12 | 半天~两天 |

**分层架构一句话**：`shared/` 是引擎，`packs/` 是玩法模板，`levels/` 是内容数据，`games/` 是产品入口。改玩法别去改 `shared/`——把新逻辑放进 `packs/` 里那个包。

### 5. 必须守住的红线

1. **适龄安全**（硬性）：禁止任何负面文字/红叉/扣分/倒计时/排行榜/闪烁/广告外链。
2. **放置失败要安静回位**，不给任何文字提示——孩子在 3 岁时读不懂「不对」只会挫败。
3. **`file://` 兼容**：不用 ES Module、不用 `fetch`，关卡数据必须写成 `.js` 挂全局变量。
4. **画风统一**：所有图形用 `shared/parts.js` 的图元拼，别手写 SVG——参数化生成器保证配色一致。
5. **改动必须跑回归**：57 项断言不是形式。

### 6. 想知道「为什么是这样」，看这三份

| 问题 | 去读 |
| --- | --- |
| 项目怎么走到今天的？踩过哪些坑？ | `docs/PROJECT_NOTES.md` |
| 为什么是 6 个包而不是 12 个？ | `docs/多机制接入的架构方案.md`（§8 是实现与方案的差异） |
| 各个包/字段具体怎么用？ | `games/vehicle-puzzle/README.md` |

> 想看**图**的：双击打开 `docs/架构图.html`（零依赖、可离线）。
> 内含三张图——分层架构、单关卡运行时数据流、加新玩法/新关卡的操作路径，
> 以及「加关卡」「加玩法」两条路径的完整代码骨架与命令速查。

### 常见第一个坑

> **在 WorkBuddy 之类的工具里预览本地 HTML 时没有声音**——那是预览面板把 HTML 塞进 `srcDoc` 沙箱 iframe，
> 相对路径加载的 mp3 全部失效。**起个本地服务用 http 地址预览**就能听到声音。这不是代码 bug。

---

## 结构速查

```
GUI-AI-Mini-Games/
├── README.md                  # 本文件：项目总说明
├── .gitignore / .gitattributes / .nojekyll
├── index.html                 # 门户页：目前只有「拼拼乐大厅」一个入口
│                              #   （老版单文件游戏降级为页面底部的存档链接）
├── shared/                    # 共享内核（puzzle-hall 使用，唯一实现）
│   ├── base.css  core.js  audio.js  drag.js  parts.js  art.js
│   └── audio/                 # 公共音频（全部玩法共用）
├── packs/                     # 机制包：每种交互模板一份
│                              # snap / place / free / link / machine / sense
├── levels/                    # 关卡数据：纯 JSON 兼容，按玩法分文件
├── games/
│   └── vehicle-puzzle/        # 唯一产品目录
│       ├── index.html         # 拼拼乐大厅（主产品）57 关 · 9 分组 · 6 玩法
│       ├── audio/             # 全部音频（大厅语音 + 老游戏音效/语音）
│       ├── legacy/            # 老版单文件游戏（已冻结存档）：index.html + design/ + 需求提示词
│       └── README.md          # 架构与扩展指南
├── tools/
│   ├── gen_audio.py           # 读 levels/*.js 自动生成语音（中英双语）
│   └── pack_single.py         # 内联成单文件分发版（自动扫描目录）
├── tests/
│   ├── cdp_test.js            # 交互回归：57 项断言（CDP 真实指针拖拽）
│   └── README.md              # 运行方式 / 覆盖表 / 测试铁律
└── docs/
    ├── PROJECT_NOTES.md       # 阶段总结 + AI 开发流程审计（先读这个）
    ├── 拼装游戏拓展分析与规划.md   # 设计文档（12 机制与认知维度矩阵）
    ├── 多机制接入的架构方案.md     # 架构方案 + §8 实现差异说明
    ├── 架构图.html            # 可视化：分层架构 / 运行时数据流 / 扩展路径（双击打开）
    └── screenshots/            # 14 张当前版本的代表性画面
```

**各目录的职责边界**（改代码前先确认自己在哪一层）：

| 目录 | 职责 | 能不能放具体游戏的内容 |
| --- | --- | --- |
| `shared/` | 引擎：舞台、音频管线、拖拽原语、零件生成器 | **不能**。一旦出现具体游戏名，它就不再是内核 |
| `packs/` | 玩法模板：每种交互形态一份 | 只放玩法逻辑，不放关卡数据 |
| `levels/` | 内容数据：纯 JSON 兼容 | 只放数据，不写逻辑 |
| `games/` | 产品入口：页面壳 + 该产品专属资源 | 可以 |
| `tools/` | 流水线：语音生成、单文件打包 | — |
| `tests/` | 验收：交互回归 | — |
| `docs/` | 决策与历史 | — |

> 生成物不入库：`games/vehicle-puzzle/dist/`（单文件分发版，`py -3 tools/pack_single.py` 随时可再生成）、
> `tests/.shots/`（回归测试的过程截图）。

## 游戏列表

| 游戏 | 目录 | 状态 | 简介 |
| ---- | ---- | ---- | ---- |
| 拼拼乐大厅 | `games/vehicle-puzzle/` | ✅ 进行中 | **57 个关卡、9 个分组、6 种玩法**（吸附拼装/区域投放/自由创作/连通/机械传动/感官问答），分层架构，可无限扩展 |
| └ 交通工具拼拼乐（老版） | `games/vehicle-puzzle/legacy/` | 🧊 已冻结 | 早期单文件版，7 个载具关卡已迁入大厅；此处仅作存档，不再维护 |

> 2026-12-09 归并：`games/` 下从两个目录收敛为一个。老游戏的 7 个载具关卡
> 通过 `tools/migrate_transport.py` 迁入新引擎，成为大厅的「交通工具」分组。

## 如何运行（速查）

- 门户：双击根目录 `index.html`，选择游戏。
- 单个游戏：进入对应目录双击 `index.html` 即可，无需服务器、无外部依赖。
- **想听到声音**：用 http 地址打开（见导览第 2 步）；`file://` 下声音正常，但工具的预览面板会因沙箱机制失效。
- 调试直达某关：URL 加 hash，如 `games/vehicle-puzzle/index.html#machine-gear`。

## 通用设计约定（新游戏请遵守）

1. **适龄与安全**（硬性约束）：禁止负面文字/红叉/扣分/倒计时/排行榜/高频闪烁/广告外链；全程正向鼓励。
2. **视觉风格**：奶油色 + 马卡龙配色、圆润卡通、大字号、柔和阴影；统一使用圆润字体栈。
3. **交互**：按钮大、间距宽；拖拽吸附范围大；动画柔和低频。
4. **声音**：本地 mp3 语音 + 音效，均需支持静音；音量柔和无爆音。
5. **持久化**：进度/设置存 `localStorage`，key 以 `cv-` 前缀命名（可按游戏换前缀，但一个游戏内保持一致）。
6. **舞台适配**：16:9 舞台居中，尺寸单位基于 `--u = min(1vw, 1.7778vh)`，保证任意窗口不变形。
7. **双语**：界面文案集中在 `I18N` 字典（zh / en），语音按语言选择（中文 `xxx.mp3` / 英文 `xxx_en.mp3`）。
8. **代码组织**：两种形态并存 —— 单文件（`games/vehicle-puzzle/legacy/`，适合独立分发）与分层（`shared/` + `packs/` + `levels/` + `games/vehicle-puzzle/`，适合多玩法扩展）。分层版的分发单位是整个仓库目录。
9. **语音来源唯一**：台词写在关卡数据里，由 `tools/gen_audio.py` 生成 mp3；**不要手写语音映射表**（那是 vehicle-puzzle 时代的老做法，已被数据驱动取代）。
10. **改动必须过回归**：`node tests/cdp_test.js` 的 57 项断言是唯一验收标准。

## 如何新增一个游戏

**单文件形态**（适合独立、可单独分发的小游戏）：

1. 在 `games/` 下新建目录（英文小写中划线命名，如 `animal-dressup/`）。
2. 目录内放置 `index.html`（单文件，样式与脚本内联）、`README.md`、需求提示词 `.md` 与 `design/` 设计稿。
3. 在本 README 的「游戏列表」表格中加一行。

**分层形态**（适合多玩法、可无限扩展）：

1. 新玩法 → 在 `packs/` 加一个机制包；新关卡 → 在 `levels/` 加一条 JSON 数据。
2. 复用 `shared/` 的舞台、音频、拖拽、零件生成器。
3. 跑 `py -3 tools/gen_audio.py` 生成语音；`py -3 tools/pack_single.py` 产出单文件分发版。

详见 `games/vehicle-puzzle/README.md`。

## 开发辅助

```bash
# 交互回归（唯一验收标准，57 项断言）
py -3 -m http.server 8767 --bind 127.0.0.1
node tests/cdp_test.js http://127.0.0.1:8767

# 语音：--list 只列计划不改文件，--force 强制重生成
py -3 tools/gen_audio.py --list
py -3 tools/gen_audio.py

# 单文件分发版（产物在 games/vehicle-puzzle/dist/，不入库）
py -3 tools/pack_single.py

# 快速截图（看单个页面状态，不做交互验证）
# 注意：Chrome 的 --screenshot 只吃绝对路径，相对路径会静默不产出文件
mkdir -p tests/.shots
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --window-size=1280,720 --virtual-time-budget=3000 \
  --screenshot="$(pwd -W)/tests/.shots/out.png" \
  "http://127.0.0.1:8767/games/vehicle-puzzle/index.html#machine-gear"
```

- 临时调试文件放 `tests/.shots/`（已被 gitignore），用完可删。
- 正式归档截图在 `docs/screenshots/`（14 张），**不要往里塞过程截图**。
