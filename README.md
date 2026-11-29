# GUI-AI-Mini-Games · 儿童小游戏合集

用 AI 辅助开发的一系列 **3～6 岁幼儿网页小游戏**。全部游戏为单文件 HTML（HTML + CSS + JS，无外部依赖），双击即可在浏览器运行，支持电脑与平板（鼠标 + 触屏拖拽）。

## 目录结构

```
GUI-AI-Mini-Games/
├── README.md                  # 本文件：项目总说明
├── .gitignore
└── games/                     # 所有小游戏，一个游戏一个目录
    └── vehicle-puzzle/        # 儿童交通工具拼装游戏
        ├── index.html         # 游戏（单文件，可直接打开）
        ├── README.md          # 该游戏的说明文档
        ├── 儿童交通工具拼装游戏-提示词.md   # 开发提示词（需求来源）
        └── design/            # UI 设计稿参考图
```

## 游戏列表

| 游戏 | 目录 | 状态 | 简介 |
| ---- | ---- | ---- | ---- |
| 交通工具拼拼乐 | `games/vehicle-puzzle/` | ✅ 已完成 | 拖拽零件拼装小汽车/出租车/轮船/飞机/消防车/警车/货车，含提示、奖励、收藏册、中英文切换 |

## 如何运行

- 任一游戏：进入对应目录，双击 `index.html` 即可，无需服务器、无外部依赖。
- 部分游戏支持 URL 参数直达某个状态（见各游戏 README）。

## 通用设计约定（新游戏请遵守）

1. **单文件结构**：每个游戏一个 `index.html`，样式与脚本内联，方便分发与运行。
2. **适龄与安全**（硬性约束）：禁止负面文字/红叉/扣分/倒计时/排行榜/高频闪烁/广告外链；全程正向鼓励。
3. **视觉风格**：奶油色 + 马卡龙配色、圆润卡通、大字号、柔和阴影；统一使用圆润字体栈。
4. **交互**：按钮大、间距宽；拖拽吸附范围大；动画柔和低频。
5. **声音**：Web Audio 合成音效 + Web Speech API 语音，均需支持静音；音量柔和无爆音。
6. **持久化**：进度/设置存 `localStorage`，key 以 `cv-` 前缀命名（可按游戏换前缀，但一个游戏内保持一致）。
7. **舞台适配**：16:9 舞台居中，尺寸单位基于 `--u = min(1vw, 1.7778vh)`，保证任意窗口不变形。
8. **双语**：界面文案集中在 `I18N` 字典（zh / en），语音按语言选择。

## 如何新增一个游戏

1. 在 `games/` 下新建目录（英文小写中划线命名，如 `animal-dressup/`）。
2. 在目录内放置 `index.html`（单文件）、`README.md`（游戏说明）、需求提示词 `.md` 与 `design/` 设计稿。
3. 在本 README 的「游戏列表」表格中加一行。
4. 提交前运行一遍游戏确认无控制台报错。

## 开发辅助

- 用无头 Chrome 快速截图验证页面状态：

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --window-size=1280,720 --virtual-time-budget=3000 \
  --screenshot=out.png "file:///E:/Admin/A-donghao/GUI-AI-Mini-Games/games/vehicle-puzzle/index.html"
```

- 临时调试文件、截图等放在目录下的 `.shots/`（已被 .gitignore 忽略），用完可删。
