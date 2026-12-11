# 拼拼乐大厅（Puzzle Hall）

> 本目录即 `games/vehicle-puzzle/`（2026-12-09 归并）：主产品「拼拼乐大厅」。
> 老版单文件游戏保留在同目录的 `legacy/` 下（已冻结），其 7 个载具关卡已迁入本产品。

面向 3～6 岁幼儿的多玩法拼装大厅。**产品上是一个游戏、多个玩法分组**；代码上分三层：`shared/` 共享内核 + `packs/` 机制包 + `levels/` 关卡数据。

全程正向鼓励：无负面文字、无红叉、无扣分、无倒计时、无排行榜、无广告。

## 目录结构

```
GUI-AI-Mini-Games/
├── index.html                      # 门户大厅：聚合所有游戏入口
├── shared/                         # 共享内核（唯一实现，全部玩法复用）
│   ├── art.transport.js           # 载具图形（由 tools/migrate_transport.py 从老游戏提取）
│   ├── base.css                    # 舞台 / 按钮 / 弹窗 / 动效 / 双语排版
│   ├── core.js                     # 页面状态机 · 存储 · 收藏册 · 语言 · 静音
│   ├── audio.js                    # AudioSys + VoiceSys（优先级 / seq / 预热）
│   ├── drag.js                     # 拖拽吸附原语 · 幽灵轮廓 · 命中判定 · 提示
│   ├── parts.js                    # 参数化零件生成器（画风自动统一）
│   ├── art.js                      # 共享图形库（用 parts.js 图元拼装）
│   └── audio/                      # 公共音频：encourage×6 · hint_voice · pass_generic · sfx×4
├── packs/                          # 机制包：每种交互模板一份
│   ├── snap.js                     # 吸附拼装（现有玩法 + M1 顺序 + M5 对称）
│   ├── place.js                    # 区域投放（M2 规律 + M3 分类 + M6 影子 + M9 路径 + M10 数量）
│   ├── free.js                     # 自由创作（M4 多解，带作品存档）
│   ├── link.js                     # 连通（M7 管道 / 电路两种变体）
│   ├── machine.js                  # 机械传动（M8 齿轮，装对就转）
│   └── sense.js                    # 感官问答（M11 声音 + M12 触感 + 情绪识别）
├── levels/                         # 关卡数据：纯 JSON 兼容，按玩法分文件
│   ├── groups.js  snap.js  animal.js  transport.js  logic.js  pattern.js
│   ├── count.js  body.js  free.js  link.js  machine.js  sense.js
├── games/
│   └── vehicle-puzzle/             # 唯一产品目录（2026-12-09 归并）
│       ├── index.html              # 拼拼乐大厅（本游戏入口）
│       ├── audio/                  # 全部音频：大厅语音 + 老游戏音效
│       ├── legacy/                 # 老版单文件游戏（已冻结存档）
│       │   ├── index.html          #   原始单文件（音频路径 ../audio/）
│       │   └── design/             #   UI 设计稿
│       └── dist/puzzle-hall.html   # 单文件分发版（由 tools/pack_single.py 生成）
└── tools/
    ├── gen_audio.py                # 读 levels/*.js 自动生成语音
    └── pack_single.py              # 内联成单文件
```

## 运行

- 整个仓库部署后访问 `index.html`（门户）→ 点进 `games/vehicle-puzzle/index.html`。
- 本地直接双击 `games/vehicle-puzzle/index.html` 也能跑（`file://` 下传统 `<script src>` 可用）。
- 单文件分发版：`py -3 tools/pack_single.py`，产出 `games/vehicle-puzzle/dist/puzzle-hall.html`（118 KB），音频需同级放 `audio/`。

调试直达（URL hash）：

- `index.html#snap-whale` / `#snap-body` / `#place-sort` / `#pattern-abab` / `#pattern-aabb` / `#count-apple` / `#count-fish` / `#free-scene` / `#free-space` / `#free-ocean` / `#link-water` / `#link-light` / `#machine-gear` / `#machine-ladder` / `#emotion-rain` / `#emotion-gift` / `#emotion-bed` / `#emotion-proud` / `#sense-shadow` → 直接进入对应关卡
- `index.html#animal` / `#logic` / `#pattern` / `#count` / `#observe` / `#body` / `#cause` / `#create` → 直接进入对应分组列表

## 五个机制包

| pack | 交互形态 | 已实现的机制 | 主训思维 | 尚未实现 |
| --- | --- | --- | --- | --- |
| `snap` | 拖到虚线轮廓自动吸附 | 现有玩法 + 身体/自我认知内容 | 形状匹配、手眼协调 | M1 有序（需 order 字段）、M5 对称（需镜像目标点） |
| `place` | 拖到某个「落点区」 | M2 规律补全(seq) + M3 分类投放(bin) + M10 数量配对(count) | 分类归类、规律归纳、数感 | M9 路径规划 |
| `free` | 画布上任意摆放，无唯一解 | M4 多解自由拼 + 作品存档 | **创造力、发散思维** | — |
| `link` | 放进网格格子里接通通路 | M7 因果连通（pipe / wire 两变体） | **因果推理**、试错规划 | — |
| `machine` | 把零件装到轴座上，装对就真的动起来 | M8 机械传动 | **因果链**、机械结构直觉 | — |
| `sense` | 看 → 点选 | M6 影子配对(match) + 情绪识别(emotion，方案外新增) | 视觉推理、**情绪认知** | M11 声音（缺音频素材）、M12 触感（需形状遮罩） |

> 机制 M1~M12 的落地状态：**7 个有实质关卡**（M2/M3/M4/M6/M7/M8/M10），另有方案外的情绪识别与身体认知；
> M1/M5/M9/M11/M12 的缺口与成本见 `docs/多机制接入的架构方案.md` §8.5。

### 卡片网格：三处共用一套

大厅、玩法内部关卡列表、收藏册三处列表使用**同一个均衡网格算法**与**同一个卡片组件**：

- 列数公式 `cols ≈ √(n × 盒宽 / 盒高)`，网格接近正方形、行列均衡，且一屏放得下（无需滚动）。
- 大厅 9 个分组 → 5 列 2 行；关卡列表 7 关 → 5 列 2 行 —— **两者卡片尺寸完全相同**（12.9u），
  页面切换时视觉连续。
- 收藏册 26 格 → 9 列 3 行，保留「贴纸格」语义（已通关显示作品，未通关显示剪影占位）。
- 卡片信息：大厅显示「N 个关卡」，关卡列表不显示（进去后数量已无意义）。
- **pad 适配**：按下缩放至 0.93 + 点击音效；`hover` 规则包在 `@media (hover: hover)` 内，
  触屏上不会残留高亮；卡片带 `touch-action: manipulation` 去掉点击延迟。
  iPad 1024×768 实测卡片 132px，竖屏 99px，均高于幼儿触控安全线（60px）。

### `machine` 包：装对就真的会动

齿轮传动是「因果关系」最直观的教具 —— 孩子把齿轮拖到轴座上，位置对了、彼此咬合了，
机器**当场转起来**，因果关系不用讲就懂了。

- 咬合判定用「中心距 ≈ 两个齿轮绘制半径之和」，容差 13px；
- 轴座圈半径 `sockets[].r` 应等于该轴座上齿轮的绘制半径（`gears[].r * 0.78`）；
- 电机是画在底图上的固定件，不需要「装」，它本身就是动力源；
- 装好的齿轮可以再拖下来重装 —— 幼儿试错零压力；
- 通关条件：全部齿轮装好 **且** 至少有一个齿轮被电机带动。

### `link` 包的电路变体

同一套连通判定，两种外观：`variant: 'pipe'`（默认，管道接水）、`variant: 'wire'`（电线接通，电池 → 灯泡）。
接通后灯泡会亮（`.bulb-lit` 光晕动画），孩子能直接看到「接对了 → 灯亮了」。

### `sense` 包的情绪识别模式

`mode: 'emotion'` 时不显示剪影，改为显示**情境图标**（下雨 / 礼物 / 小床 / 星星），
从 4 个表情里选对应的那个。

### place 包的三种落点区类型

由关卡数据的 `zones[].type` 决定：

| type | 含义 | 关卡数据要点 | 通关条件 |
| --- | --- | --- | --- |
| `bin` | 分类投放 | `accept: [类别...]`，区里放哪几样都行 | 每区的 accept 都放满 |
| `seq` | 规律补全 | `slots: [{x,y,item,accept}]`，有 `item` 的是已给出图案，无 `item` 的是空槽（显示 ?） | 所有空槽被填上 |
| `count` | 数量配对 | `need: 数字`、`countArt: 图标id` | 每个区放满 need 个 |

```js
// 规律补全：ABAB
{ "id": "row1", "type": "seq", "x": 540, "y": 300,
  "slots": [
    { "slotId": "s1", "x": 250, "y": 300, "item": "apple", "accept": ["apple"] },
    { "slotId": "s2", "x": 395, "y": 300, "item": "lemon", "accept": ["lemon"] },
    { "slotId": "s5", "x": 830, "y": 300, "accept": ["apple"] }   // 无 item = 要填的空槽
  ] }

// 数量配对
{ "id": "basket", "type": "count", "x": 540, "y": 300, "w": 250, "h": 230,
  "need": 3, "countArt": "apple", "accept": ["apple"] }
```

物品用 `kind` 声明逻辑类别、`art` 声明外观（两者可以不同，用于「同一类的不同造型」）：

```js
{ "id": "cand-apple", "kind": "apple", "art": "apple" }
```

每个包的统一签名：

```js
PH.Packs.register('place', {
  create(ctx) {},     // 渲染本关内容
  onDrop(part, target) {},   // 判定：'accept' | 'wait'
  hint() {},
  levelPreview(lv) {}, winPreview(lv) {}, slotPreview(lv) {}, slotSilhouette(lv) {}
});
```

## 新增一个机制包

1. 在 `packs/` 新建 `xxx.js`，`PH.Packs.register('xxx', {...})`，实现上表里的方法；
2. 在 `shared/drag.js` 里复用 `onHit / onDrop / onHover / onAccepted / onBegin` 钩子，不要另写一套拖拽；
3. 在 `levels/` 新建数据文件（**必须是严格 JSON**，因为 `tools/gen_audio.py` 直接解析），用 `PH.Levels.registerAll([...])` 注册；
4. 在 `levels/groups.js` 里登记分组；
5. 跑 `py -3 tools/gen_audio.py` 生成语音。

## 新增一个关卡

在 `levels/*.js` 里追加一条：

```js
{
  "id": "snap-cat",
  "pack": "snap",
  "group": "animal",
  "art": "snap-cat",              // 对应 shared/art.js 里注册的图形
  "theme": "orange",
  "sticker": "cat",
  "anim": "hop",
  "title": { "zh": "拼小猫", "en": "Build a Cat" },
  "voice": {
    "name":  { "zh": "小猫", "en": "kitten" },
    "intro": { "zh": "小猫喵喵叫，最爱小鱼干。", "en": "Kittens say meow." }
  }
}
```

`id` 会决定语音文件名（`name_snap_cat.mp3` / `intro_snap_cat.mp3`，连字符转下划线）。

## 语音方案（A+B）

- **A 通用语复用**：所有关卡共用 `pass_generic`（"恭喜你，拼好啦！"），通关时自动接上该关的 `name_<levelId>`。
- **B 名称按需生成**：每关按需生成 `name_<levelId>`（物体名）与 `intro_<levelId>`（轻科普）。
- 中英双语：中文 `xxx.mp3`，英文 `xxx_en.mp3`，切换语言自动换文件。

音频目录分工：

- `shared/audio/` —— 全部玩法共用（鼓励语、提示语、通用通关语、4 个音效）
- `games/vehicle-puzzle/audio/` —— 本游戏的关卡语音

`tools/gen_audio.py` 会自动解析 `levels/*.js` 生成全部语音，并从 `games/vehicle-puzzle/audio/` 复制公共音效。新增关卡后跑一次即可，零手工。

## 美术方案：参数化零件生成器

新增内容不再手写 SVG，而是用 `shared/parts.js` 的图元拼装，画风自动统一：

```js
var T = PH.Parts.theme.orange;      // 7 套马卡龙配色
PH.Parts.circle(cx, cy, r, T.fill, T.line);
PH.Parts.ellipse(cx, cy, rx, ry, T.fill, T.line);
PH.Parts.rect(x, y, w, h, r, T.fill, T.line);
PH.Parts.star(cx, cy, r, T.fill, T.line);
PH.Parts.leaf(cx, cy, len, wid, rot, T.fill, T.line);
PH.Parts.flower(cx, cy, r, T.fill, T.line);
PH.Parts.eye(cx, cy, r, T.line);
PH.Parts.cloud(cx, cy, s, T.fill, T.line);
```

复合图形放在 `shared/art.js`（如 `PH.Art.whale(T)` / `PH.Art.catArt(T)`），通过 `PH.Art.register(levelId, fn)` 关联到关卡。

## 关键实现约定（踩坑记录）

1. **`getBBox()` 前必须先挂 DOM** —— detached 的 SVG 元素量不到真实几何，包围盒会是 0。
2. **`pointermove/pointerup` 必须挂在 window 上** —— 指针移出零件元素后，元素级监听不再触发，会导致「按下后拖不动」。
3. **零件要加透明命中区** —— 细线条/小零件的包围盒里大半是空白，幼儿按在空白处抓不动。`makePart` 已自动按包围盒铺 `.hit` 矩形；原点在中心的图形用 `PH.Drag.addHitBox(part, w, h)`。
4. **网格方向的行列不要写反** —— `DIRS = { N:[-1,0], S:[1,0], E:[0,1], W:[0,-1] }`（行、列），写反会导致连通判定永远不成立。
5. **`style.display = ''` 会被 CSS 的 `display:none` 接管** —— 要给具体值（如 `'inline-flex'`）。
6. **`file://` 红线** —— 不用 ES Module、不用 `fetch`，关卡数据必须写成 `.js` 挂全局变量。
7. **调试 CDP 测试要 `Network.setCacheDisabled`** —— 否则会拿到旧的 `shared/*.js`，测出来的结果全是假的。

## 持久化

`localStorage`：

- `cv-hall-settings` —— 设置（语音/音效/自动提示/科普/静音/语言）
  - `autoHint`：**空闲 15 秒自动给一次提示**（进入关卡/成功拖放/手动提示都会重置计时，通关后清除）
  - `facts`：控制入场科普语音是否播放
- `cv-hall-progress` —— `{ cleared: [...], stickers: [...], works: {...} }`
  - `cleared`：已通关的关卡 id（`group:levelId`）
  - `stickers`：已解锁的贴纸
  - `works`：**自由拼贴的作品存档**（每个零件的图案与落点），收藏册里会原样回放孩子自己的作品

与 `vehicle-puzzle` 的 `cv-settings` / `cv-collection` 互不影响。

## 双语

界面文案集中在 `shared/core.js` 的 `PH.I18N = { zh, en }`；关卡文案在 `levels/*.js` 的 `title` / `voice` / `label` 里；语音文件按 `_en` 后缀切换。
