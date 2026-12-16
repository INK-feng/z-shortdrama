# 人物剧照母版（v4.0 现行：A 格式 / 全景 / 默认9:16 / 中英两版）

> 2026-12-16 改写：按 A 格式（类型声明 → 构图机位 → 主体与环境 → 光与材质 → 负向/参数）写成一整段；中英两版都要输出；中文版全中文（ARRI、Kodak、Sony 等专名除外）；参数行照给，用不用由人。旧版半身/中景母版已从现行参考撤下（历史见 git）。照用时仍以 `SKILL.md` 为准。
> 街拍型 / 决定性瞬间参考另见 `references/decisive-moment-patterns.md`；本文件仍是默认 9:16 全身定妆母版。

## 一、中文直输版（9:16）

「一张纯真人实拍质感的电影角色定妆全景照，竖版9:16构图。50毫米全画幅定焦，平视高度，人物位于画面左侧三分线，从头到脚完整入镜，头顶与脚下各留少量空间，两只鞋完整，鞋底下方留出一条地面，人物右侧留出约四成空间给被屏幕绿光照亮的苔藓墙，前景干净。画面中只有一位二十多岁的亚洲女性：她清瘦鹅蛋脸，真实皮肤纹理，深色微卷长发过肩，发间别着一小枝干花；她刚摘下头戴式耳机，抬眼看向镜头，神情松弛而专注，双手还捧着耳机；她穿米白粗针织开衫，内搭苔绿细针织长裙，脚穿棕色旧皮短靴。背景是虚化的电竞桌一角：苔藓和小白花从键盘缝里长出来，屏幕发出苔绿色柔光。光线由画面内光源驱动：屏幕绿光从左前方柔和打亮她的侧脸，窗边暖金色晨光从右侧补充，电影级布光，真实阴影；画面低饱和，Sony A7R IV 相机质感，富士400H 胶片色调，细微胶片颗粒，真实服装、真实植物、实拍现场感；整个人从头发到鞋清晰，只有背景虚化。画面里只有她一个人，没有可读文字、标志或水印。」

参数行（照给，用不用由人）：
`--ar 9:16 --style raw --s 70 --preview --no cropped feet, cut-off shoes, half-body, medium shot, close-up`

## 二、英文版（9:16）

「A photoreal live-action film character reference still, full-body, 9:16 vertical frame. 50mm full-frame prime, eye level; the woman stands on the left third, entire figure head to toe in frame, both shoes fully visible with a strip of floor beneath, right side negative space for a mossy wall lit by screen glow. Only one young Asian woman: slim oval face, dark wavy hair with a small dried flower, holding over-ear headphones, relaxed focused gaze into the camera; off-white chunky-knit cardigan, moss-green long knit dress, worn brown leather boots. Softly blurred esports desk corner, moss and tiny white flowers between keys, green glow; practical screen light from front left, warm morning window light from the right, real shadows; low saturation, Sony A7R IV, Fuji 400H. Whole figure sharp head to toe, background soft. She is alone; no readable text, logo or watermark.」

参数行（照给，用不用由人）：
`--ar 9:16 --style raw --s 70 --preview --no cropped feet, cut-off shoes, half-body, medium shot, close-up`

## 三、示例示范了什么

- **A 格式**：第一段是类型声明（媒介+类型+9:16），第二段是构图机位，第三段是主体与环境，第四段是光与材质，第五段是负向/参数
- **全景写法**：人物从头到脚完整入镜 + 头顶与脚下各留少量空间 + 两只鞋完整 + 鞋底下方留出地面
- **瞬间而非状态**：「刚摘下耳机」「抬眼看向镜头」
- **光源来自画面内**：屏幕绿光 + 窗边晨光
- **整身清晰**：从头到脚都清晰，背景才虚化
- **每段 1–2 条可验收细节**：造型与背景只留能看懂气质/材质的锚点，不搬整份角色档案
- **两版+参数**：中文、英文各一条；参数行照给，用不用由人

## 四、出图验收（硬失败，直接重抽）

- 两只鞋不完整 / 鞋底被切 → 失败
- 人物不是从头到脚都在画面内 → 失败
- 头顶没有留边 → 失败
- 脚部模糊或背景比人更抢 → 失败
