# tests/ —— 交互回归测试

本目录是**正式测试**，随仓库入库。此前回归脚本一直散落在被 gitignore 的 `.shots/` 临时目录里，
「57/57 通过」的说法无法被任何人复现——2026-12-08 归档整理时移入本目录。

## 为什么用 CDP 而不是直接调函数

`cdp_test.js` 通过 Chrome DevTools Protocol 派发**真实的 `Input.dispatchMouseEvent`**，
按下→逐帧移动→释放，和孩子的操作路径完全一致。调内部函数（如直接 `PH.Drag.onDrop(...)`）
只能验证逻辑，验证不了「指针移出零件后事件还在不在」「包围盒空白处抓不抓得住」这类
只有真实输入才暴露的问题——项目里至少 3 个真 bug（拖拽丢事件、命中区空白、CDP 缓存）
是只有这种方式才能测出来的。

## 运行

```bash
# 1. 起本地服务（任意静态服务器均可）
py -3 -m http.server 8767 --bind 127.0.0.1

# 2. 跑回归（另开终端）
node tests/cdp_test.js http://127.0.0.1:8767
```

前置条件：

- node >= 22（用内置 `WebSocket`，无第三方依赖）
- Chrome（默认路径 `C:/Program Files/Google/Chrome/Application/chrome.exe`，
  不同路径用环境变量 `CHROME_PATH` 覆盖）
- Chrome 用独立的临时 profile（`%TEMP%/cdp-hall-profile`），不影响日常浏览器

退出码：`0` = 全部通过且零 JS 错误；非 `0` = 有失败或有页面异常。
过程截图输出到 `tests/.shots/`（已被 gitignore，仅排查用）。

## 当前覆盖（67 项断言）

| 板块 | 断言数 | 覆盖内容 |
| --- | --- | --- |
| snap 吸附拼装 | 3 | 进入 / 4 件全吸附 / 通关进奖励页 |
| place 分类投放 | 3 | 进入 / 6 件归位 / 通关 |
| pattern 规律补全 | 5 | 序列 5 格 / 放错安静回位 / 放对填缺 / 第二关同样可解 |
| count 数量配对 | 5 | 目标数 3 / 放满即止（第 4 件放不进） / 通关 / 第二关 need=4 |
| free 自由创作 | 4 | 5 件放画布 / 出现「完成作品」/ 不自动通关 / **作品存档进收藏册** |
| link 管道接通 | 3 | 三段管道连通变绿 / 通关 |
| link-light 电路 | 4 | wire 变体 / 电线接通且**灯泡发光** / 通关 |
| machine 齿轮 | 5 | 两齿轮装上 / **咬合后真的转起来** / 通关 / 三齿轮连锁 |
| snap-body 身体 | 3 | 5 个身体零件 / 拼完通关 |
| emotion 情绪 | 4 | 四候选 / 显示情境图标 / 选错不通关 / 选对通关 |
| sense 影子配对 | 4 | 三候选 / 选错只轻晃 / 选对通关 |
| 68 关内容包 | 6 | 3 个新规律 / 3 个新影子 / 2 个新分类 / 双目标数数 / 动物园作品存档 / 新转弯水管 |
| 设置开关接线 | 4 | **facts 关→科普不播 / 开→播；autoHint 开→空闲触发 / 关→不计时** |
| 通用 | 9 | 手动提示 / 重置 / 收藏册 / 切英文 / 根门户两个入口 |
| 全程 | — | 任何 `Runtime.exceptionThrown` / `console.error` 都会让整体判负 |

## 本项目测试的几条铁律（踩坑换来的）

1. **必须 `Network.setCacheDisabled`**——否则 CDP 会拿到旧的 `shared/*.js`，
   测出来全是假结果（本项目的回归脚本踩过两次）。
2. **导航带 hash 切关卡时必须加自增 query**（`?r=N#levelId`）——同页 hash 变化不触发重载。
3. **`Runtime.evaluate` 拿 DOM 元素不能 `returnByValue`**——要包成
   `(() => { const b = document.getElementById('x'); return b ? b.style.display : 'missing'; })()`。
4. **测拖拽的起点必须用 `p.center`（零件当前所在位置）**，不是 `p.cx/p.cy`（那是最终目标位）。

## 与 vehicle-puzzle 的关系

老游戏（单文件、无分层）没有对应测试；它的回归靠 `.shots/` 时代的人工核查截图。
若日后迁移到新壳（架构方案 S3），本测试是迁移验收的唯一标准。
