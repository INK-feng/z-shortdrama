# 人物剧照母版（v3.7 现行：全景 / full-body）

> 2026-12-15 重写：旧版「85mm 平视半身定妆 / 35mm 中景街拍」已从现行参考撤下（历史见 git）——它们会把 MJ 带回半身构图。现行人物剧照 / 定妆一律全景：第一句写 `full-body full-length shot`，人物从头到脚完整入画，两只鞋完整可见，鞋下留一条地面。照用时仍以 `SKILL.md` 为准。

## 一、定妆型（全景，3:4）——中文直输版

「Full-body full-length shot，entire figure from head to toe，both shoes fully visible, a strip of floor beneath them。一张纯真人实拍质感的电影角色全身定妆照（全景），竖版3:4构图，50mm全画幅定焦，平视。一位二十多岁的亚洲女性站在画面左三分线，右侧约四成留白给被晨光照亮的苔藓墙；清瘦鹅蛋脸，深色微卷长发别着一小枝干花，双手捧着刚摘下的头戴式耳机，抬眼看向镜头。米白粗针织开衫、苔绿长裙、棕色旧皮短靴。背景是虚化的电竞桌一角：苔藓和小白花从键盘缝里长出，屏幕发出苔绿色柔光；整个人从头到脚清晰，只有背景虚化。Sony A7R IV 质感，富士400H 色调，细微颗粒。」

`--ar 3:4 --style raw --s 70 --no cropped feet, cut-off shoes, half-body, medium shot, close-up, extra people, readable text, logo, watermark`

## 二、定妆型（全景，3:4）——英文版

「Full-body full-length shot of a young Asian woman, entire figure from head to toe, both shoes fully visible with a strip of floor beneath, standing on the left third, right side negative space for a mossy wall lit by morning light. Slim oval face, dark wavy hair with a small dried flower, holding over-ear headphones, looking into the camera. Off-white chunky-knit cardigan, moss-green long knit dress, worn brown leather boots. Softly blurred esports desk corner, moss and tiny white flowers between keys, green screen glow; whole figure sharp head to toe, only the background out of focus, Sony A7R IV, Fuji 400H, subtle grain.」

`--ar 3:4 --style raw --s 70 --no cropped feet, cut-off shoes, half-body, medium shot, close-up, extra people, readable text, logo, watermark`

## 三、9:16 变体

- 角色参考默认 **3:4**；确需 9:16 时，平台/参数明确设 9:16（`--ar 9:16`），把侧边留白从四成收窄到约两成，仍保留 `full-body full-length shot`、两只鞋完整、鞋下地面。
- 不要把 3:4 的四成侧边留白照搬到 9:16；窄画幅里全身与大面积侧墙会抢位置。

## 四、示例示范了什么

- **第一句就锁全景**：`full-body full-length shot` + `entire figure from head to toe` + 两只鞋完整 + 鞋下地面
- **瞬间而非状态**：「刚摘下耳机」「抬眼看向镜头」
- **光源来自画面内**：屏幕绿光 + 窗边晨光
- **整身清晰**：从头到脚清楚，只有背景虚化（不写「浅景深 / 背景虚化」当主要构图）
- **每段 1–2 条可验收细节**：造型与背景只留能看懂气质/材质的锚点，不搬整份角色档案

## 五、出图验收（硬失败，直接重抽）

- 两只鞋不完整 / 鞋底被切 → 失败
- 人物不是从头到脚都在画面内 → 失败
- 头顶没有留边 → 失败
- 脚部模糊或背景比人更抢 → 失败
