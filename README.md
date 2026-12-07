# GUI-AI-Mini-Games · 儿童小游戏合集

用 AI 辅助开发的一系列 **3～6 岁幼儿网页小游戏**。零依赖、零构建，双击即可在浏览器运行，支持电脑与平板（鼠标 + 触屏拖拽）。

## 目录结构

```
GUI-AI-Mini-Games/
├── README.md                  # 本文件：项目总说明
├── .gitignore / .gitattributes / .nojekyll
├── index.html                 # 门户大厅：聚合所有游戏入口
├── shared/                    # 共享内核（puzzle-hall 使用，唯一实现）
│   ├── base.css  core.js  audio.js  drag.js  parts.js  art.js
│   └── audio/                 # 公共音频（全部玩法共用）
├── packs/                     # 机制包：每种交互模板一份
│                              # snap / place / free / link / machine / sense
├── levels/                    # 关卡数据：纯 JSON 兼容，按玩法分文件
├── games/                     # 产品入口，一个游戏一个目录
│   ├── puzzle-hall/           # 拼拼乐大厅（多玩法版）index.html + audio/ + README
│   └── vehicle-puzzle/        # 交通工具拼拼乐（单文件经典版，含 design/ 与需求提示词）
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
    └── screenshots/            # 14 张当前版本的代表性画面
```

> 生成物不入库：`games/puzzle-hall/dist/`（单文件分发版，`py -3 tools/pack_single.py` 随时可再生成）、
> `tests/.shots/`（回归测试的过程截图）。

## 游戏列表

| 游戏 | 目录 | 状态 | 简介 |
| ---- | ---- | ---- | ---- |
| 交通工具拼拼乐 | `games/vehicle-puzzle/` | ✅ 已完成 | 拖拽零件拼装小汽车/出租车/轮船/飞机/消防车/警车/货车，含提示、奖励、收藏册、中英文切换 |
| 拼拼乐大厅 | `games/puzzle-hall/` | ✅ 已完成 | 6 种玩法（吸附拼装/区域投放/自由创作/连通/机械传动/感官问答）、8 个分组、19 个关卡，分层架构，可无限扩展玩法与关卡 |

## 文档导读

| 想了解 | 读 |
| --- | --- |
| 项目演进史与 AI 开发方法论 | `docs/PROJECT_NOTES.md` |
| 当前架构与各机制包怎么写 | `games/puzzle-hall/README.md` |
| 为什么这么设计（含实现差异） | `docs/多机制接入的架构方案.md` |
| 12 种机制的原始规划 | `docs/拼装游戏拓展分析与规划.md` |
| 怎么跑回归测试 | `tests/README.md` |

## 如何运行

- 门户：双击根目录 `index.html`，选择游戏。
- 单个游戏：进入对应目录双击 `index.html` 即可，无需服务器、无外部依赖。
- 部分游戏支持 URL 参数直达某个状态（见各游戏 README）。

## 通用设计约定（新游戏请遵守）

1. **适龄与安全**（硬性约束）：禁止负面文字/红叉/扣分/倒计时/排行榜/高频闪烁/广告外链；全程正向鼓励。
2. **视觉风格**：奶油色 + 马卡龙配色、圆润卡通、大字号、柔和阴影；统一使用圆润字体栈。
3. **交互**：按钮大、间距宽；拖拽吸附范围大；动画柔和低频。
4. **声音**：本地 mp3 语音 + 音效，均需支持静音；音量柔和无爆音。
5. **持久化**：进度/设置存 `localStorage`，key 以 `cv-` 前缀命名（可按游戏换前缀，但一个游戏内保持一致）。
6. **舞台适配**：16:9 舞台居中，尺寸单位基于 `--u = min(1vw, 1.7778vh)`，保证任意窗口不变形。
7. **双语**：界面文案集中在 `I18N` 字典（zh / en），语音按语言选择（中文 `xxx.mp3` / 英文 `xxx_en.mp3`）。
8. **代码组织**：两种形态并存 —— 单文件（`games/vehicle-puzzle/`，适合独立分发）与分层（`shared/` + `packs/` + `levels/` + `games/puzzle-hall/`，适合多玩法扩展）。分层版的分发单位是整个仓库目录。

## 如何新增一个游戏

**单文件形态**（适合独立、可单独分发的小游戏）：

1. 在 `games/` 下新建目录（英文小写中划线命名，如 `animal-dressup/`）。
2. 目录内放置 `index.html`（单文件，样式与脚本内联）、`README.md`、需求提示词 `.md` 与 `design/` 设计稿。
3. 在本 README 的「游戏列表」表格中加一行。

**分层形态**（适合多玩法、可无限扩展）：

1. 新玩法 → 在 `packs/` 加一个机制包；新关卡 → 在 `levels/` 加一条 JSON 数据。
2. 复用 `shared/` 的舞台、音频、拖拽、零件生成器。
3. 跑 `py -3 tools/gen_audio.py` 生成语音；`py -3 tools/pack_single.py` 产出单文件分发版。

详见 `games/puzzle-hall/README.md`。

## 开发辅助

- 用无头 Chrome 快速截图验证页面状态：

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --window-size=1280,720 --virtual-time-budget=3000 \
  --screenshot=out.png "file:///E:/Admin/A-donghao/GUI-AI-Mini-Games/games/vehicle-puzzle/index.html"
```

- 交互回归测试：起本地服务后 `node tests/cdp_test.js http://127.0.0.1:8767`（57 项断言，详见 `tests/README.md`）。
- 语音批量生成：`py -3 tools/gen_audio.py`（`--list` 只列计划，`--force` 强制重生成）。
- 临时调试文件、截图等放在目录下的 `.shots/`（已被 .gitignore 忽略），用完可删。
