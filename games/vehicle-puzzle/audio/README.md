# 台词 & 文件名对照表（配音清单）

所有音频放在 `games/vehicle-puzzle/audio/` 文件夹，格式 mp3。替换/新增音频直接覆盖同名文件即可，无需改代码。

## 一、通用鼓励（零件吸附成功时随机播放）

| 台词 | 文件名 |
|---|---|
| 太棒啦！ | encourage_01.mp3 |
| 放得真好～ | encourage_02.mp3 |
| 你真厉害！ | encourage_03.mp3 |
| 哇，答对咯！ | encourage_04.mp3 |
| 好棒呀小朋友！ | encourage_05.mp3 |
| 继续加油！ | encourage_06.mp3 |

## 二、各关卡（通关祝贺 + 科普介绍）

| 关卡 | 通关台词 | 通关文件名 | 科普台词 | 科普文件名 |
|---|---|---|---|---|
| 小汽车 | 恭喜你，拼好小汽车啦！ | pass_car.mp3 | 小汽车可以载着我们出门游玩。 | intro_car.mp3 |
| 出租车 | 恭喜你，拼好出租车啦！ | pass_taxi.mp3 | 出租车可以接送乘客去目的地。 | intro_taxi.mp3 |
| 轮船 | 恭喜你，拼好轮船啦！ | pass_ship.mp3 | 轮船可以在大海上航行。 | intro_ship.mp3 |
| 飞机 | 恭喜你，拼好飞机啦！ | pass_plane.mp3 | 飞机可以带着大家在天上飞行。 | intro_plane.mp3 |
| 消防车 | 恭喜你，拼好消防车啦！ | pass_truck.mp3 | 消防车可以帮助消防员灭火救人。 | intro_truck.mp3 |
| 警车 | 恭喜你，拼好警车啦！ | pass_police.mp3 | 警车可以帮助警察叔叔维护秩序。 | intro_police.mp3 |
| 货车 | 恭喜你，拼好货车啦！ | pass_lorry.mp3 | 货车可以运送很多货物。 | intro_lorry.mp3 |

## 三、音效

| 音效说明 | 文件名 | 触发时机 |
|---|---|---|
| 拖拽吸附叮咚音 | sound_attach.mp3 | 零件吸附成功瞬间 |
| 拼装完成庆祝音效 | sound_complete.mp3 | 全部拼装完成、进入奖励页时 |
| 按钮点击音 | sound_click.mp3 | 点击任意按钮（可选，缺失静音） |
| 提示音 | sound_hint.mp3 | 出现提示时（可选，缺失静音） |

## 四、可选语音（缺失自动静音，不影响运行）

| 台词 | 文件名 | 触发时机 |
|---|---|---|
| 放这里试试 | hint_voice.mp3 | 点击提示按钮时 |
| 我们来拼××吧！/ ××科普台词 | intro_\<id\>.mp3 | 进入关卡时（当前复用科普音频） |

## 命名规则（后续新增关卡沿用）

- 鼓励语：`encourage_编号.mp3`（加到代码里 `AUD` 表即可参与随机）
- 通关祝贺：`pass_<载具id>.mp3`
- 科普介绍：`intro_<载具id>.mp3`
- 音效：`sound_<用途>.mp3`

载具 id 与关卡对应：car=小汽车、taxi=出租车、ship=轮船、plane=飞机、truck=消防车、police=警车、lorry=货车。

> 注意：你的原始对照表里货车写的是 `pass_truck.mp3`，但代码里消防车的 id 是 `truck`，为避免冲突，货车的文件名已改为 `pass_lorry.mp3` / `intro_lorry.mp3`（对应代码里的载具 id `lorry`）。项目里没有火箭关卡；如后续新增火箭，按 `pass_rocket.mp3` / `intro_rocket.mp3` 命名即可。

## 兼容说明

- 前期用 AI 生成童声 mp3 放入文件夹即可生效；后续换真人录音，直接覆盖同名文件，架构不变。
- 文件缺失时对应语音/音效自动静音，游戏不受影响。
- 建议采样率 44.1kHz、单声道、128kbps 以上，音量正常化到 -16 LUFS 左右（童声清晰不刺耳）。
