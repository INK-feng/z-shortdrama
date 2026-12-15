# 人物剧照母版（v3.9 现行：全景 / 默认9:16 / 中英两版）

> 2026-12-16 改写：人物剧照默认画幅 9:16；**中英两版都要输出**；中文直输版全中文（ARRI、Kodak 等专名除外）；**参数行照给，用不用由人**。旧版半身/中景母版已从现行参考撤下（历史见 git）。照用时仍以 `SKILL.md` 为准。

## 一、中文直输版（9:16）

一位二十多岁的亚洲女性全身入镜，站在画面左侧三分线。画面是真人实拍电影质感的9:16竖版全景定妆照。两只鞋完整，鞋底下方留出一条地面，头顶上方也留出空间，整个人从头发到鞋都清晰。
她清瘦鹅蛋脸，真实皮肤纹理，深色微卷长发过肩，发间别着一小枝干花；她刚摘下头戴式耳机，抬眼看向镜头，神情松弛而专注，双手还捧着耳机。
她穿米白粗针织开衫，内搭苔绿细针织长裙，脚穿棕色旧皮短靴。
背景是虚化的电竞桌一角：苔藓和小白花从键盘缝里长出来，屏幕发出苔绿色柔光；人物右侧留出约四成空间给被晨光照亮的苔藓墙。画面低饱和，索尼 A7R IV 实拍质感，富士400H 色调，细微胶片颗粒。

参数行（照给，用不用由人）：
`--ar 9:16 --style raw --s 70 --preview --no cropped feet, cut-off shoes, half-body, medium shot, close-up`

## 二、英文版（与中文版并行输出）

A young Asian woman standing on the left third, entire figure from head to toe; full-body full-length shot, photoreal live-action film still, 9:16 vertical frame. Both shoes fully visible with a strip of floor beneath them; clear space above her head. Slim oval face, dark wavy shoulder-length hair with a small dried flower, holding over-ear headphones, looking into the camera. Off-white chunky-knit cardigan, moss-green long knit dress, worn brown leather boots. Softly blurred esports desk corner, moss and tiny white flowers between keys, green screen glow, warm morning window light; whole figure sharp head to toe, only the background out of focus, Sony A7R IV, Fuji 400H, subtle grain.

参数行（照给，用不用由人）：
`--ar 9:16 --style raw --s 70 --preview --no cropped feet, cut-off shoes, half-body, medium shot, close-up`

## 三、示例示范了什么

- **开头就是人物主语**：第一句写人物和全身入镜，紧接一句写 9:16 竖版全景定妆照
- **鞋和地面用正面描述**：两只鞋完整 + 鞋底下方留出一条地面 + 头顶留空间
- **瞬间而非状态**：「刚摘下耳机」「抬眼看向镜头」
- **光源来自画面内**：屏幕绿光 + 窗边晨光
- **整身清晰**：从头到脚都清晰，背景才虚化
- **每段 1–2 条可验收细节**：造型与背景只留能看懂气质/材质的锚点，不搬整份角色档案

## 四、出图验收（硬失败，直接重抽）

- 两只鞋不完整 / 鞋底被切 → 失败
- 人物不是从头到脚都在画面内 → 失败
- 头顶没有留边 → 失败
- 脚部模糊或背景比人更抢 → 失败
