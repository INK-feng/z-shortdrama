---
name: z-gpt
description: "Z-GPT：GPT Image生图提示词统一入口（原「人设」「生图」两技能已归档并入本技能）。角色类需求（人/动物/生物）自动走4面板character sheet四宫格流程；场景类需求自动走9宫格场景参考图+场景plate流程；正片出图/重绘/修图走生图稳固四层（构图+光色+材质+防脏）。当用户需要GPT生图提示词、gpt-image/image_gen出图、角色参考图、人设、character sheet、四宫格、动物设定、场景参考图、场景设定、正片出图、生图、出图、重绘、修图、净化、去脏、材质、质感、光影、电影感画面时使用。两分支互哺：四宫格产出=角色一致性锚供正片生图挂载；生图材质规则与负面卫生反哺角色设定。Pipeline 3.0：MJ首版出图用 z-mj，GPT侧一切（角色锚图/场景/正片稳固/重绘）全走本技能。GPT线唯一正主。"
---

# Z-GPT（GPT生图提示词统一入口）

为AI短剧/短片项目编写GPT Image（gpt-image / image_gen / IM2）生图提示词的**唯一入口**。本技能由原「人设」（四宫格）与「生图」（稳固四层）两技能合并而成（旧壳已归档，本技能为GPT线唯一正主）：角色走四宫格，场景走场景流程，正片与重绘走稳固四层，三分支共享同一套材质、光影、参考库与负面卫生纪律，并按互哺协议互相优化。

> **双语硬规则（最高优先级）**：本技能所有生图提示词都必须同时输出**英文 Prompt 主稿 + 完整中文翻译**；角色四宫格、场景参考图（9宫格）、正片/重绘全部适用。只出英文视为未完成。输出顺序见 Output Shape。

**Pipeline 3.0定位**：MJ第一版出图用 z-mj（MJ线唯一正主）；GPT侧的一切（角色锚图、场景参考图、正片稳固、重绘修图）全部走本技能。图像端链路：z-mj 首版出图 → 本技能换元素/统一材质/清细节稳固。

**角色线链路（实测定稿）**：z-mj 出**正面定妆照式选角照**（像素干净）→ 选角照作为四宫格**唯一参考锚** → 本技能四宫格 → 正片/视频挂四宫格锚。决定性瞬间图与剧情图只做风格叙事探索，**不进锚定链路**（回头角度/复杂切光/虚化前景=像素污染）。

## 第一步：路由判断（写prompt前必做）

拿到生图需求，先判断类型，再进入对应分支：

| 需求特征 | 路由到 | 产出形态 |
|---|---|---|
| 角色（人/动物/生物），需要设定图/参考图/三视图 | **分支A：角色四宫格** | 4面板2x2 character sheet |
| 场景/地点/空间，需要设定参考 | **分支B：场景参考图** | 9宫格多角度 或 单张场景plate |
| 正片出图（喂视频产线的成片帧）、重绘、修图、去脏、变清晰 | **分支C：稳固四层** | 单帧cinematic still |
| 混合需求（新项目：既要角色又要场景） | **先A后B**：先四宫格出角色锚图，再出场景，最后正片挂锚出图 | 依序多产物 |
| 海报/封面/产品图 | **分支C**（用产品recipe） | 单张 |

判断口诀：**是人/是动物→四宫格；是地方→场景图；是成片/返工→稳固四层。** 拿不准时问一句「这是角色设定还是成片画面」，不要猜。

## 分支A：角色四宫格（4面板character sheet）

角色参考图**必须**使用4面板2x2 grid格式，不是单张环境立绘。动物/生物角色走完全相同流程（见下节）。

**4面板布局**：
- 上排左：FACE FRONT（正面脸）
- 上排右：FACE SIDE（侧面脸）
- 下排左：BODY FRONT (NO FACE)（正面全身·刻意无脸）
- 下排右：BACK（背面全身）

**下排全身纪律**：下排两个panel必须到鞋完整入画（脚底留margin）——P4 从头到鞋，P3 刻意切头（头出画，见棚拍规则无脸写法），服装含裤+鞋在四panel一致锚定。半身、裁脚、裁鞋=失败点对账硬项一票否决。

**棚拍规则（中性光律+轻框律，替代旧侧逆光冷蓝棚拍）**：
- 纯平中性灰背景（#808080），四 panel 同底同曝光
- 柔和均匀正面白光（5000K）、低对比、仅脚底自然软影——**零色彩倾向**：无冷暖染色、无方向光、无轮廓光、无暗角。**调色归场景参考图，锚图只交材质与身份真相**（染色交给场景参考图，四宫格不能带色调倾向）
- 底左 panel 无脸写法=**顶边切于下巴下方、头出画**（比「留白无脸」可靠）；无脸面板不画眼镜等配饰
- **轻框律**：四等分 panel+细缝隔（thin gutters）+角上小标签；禁粗边框、嵌套框、标题横幅（实测：重框+标题=生成框过多病灶）
- 侧脸 panel 两案按角色选：strict 90° 侧脸（案例甲）／slight three-quarter（案例乙）

**实战范式定稿（实测转正，四宫格最高标准）**：

骨架照抄标准范式模板（实测评价最高的定稿角色卡）：
1. 标题行：CHARACTER SHEET — [NAME], [AGE], [身份]. 2x2 grid, four panels, **same man in every panel**（一致性显式声明）
2. 面板定义块先于人物块：FACE FRONT / FACE SIDE = strict 90° 侧脸或 slight three-quarter（两案按角色选） / BODY FRONT (NO FACE) = 顶边切于下巴下方·头出画 / BACK
3. 皮肤锁死（防 AI 默认做成黑眼圈哭相）：**the skin itself is clear and even, matte, with visible pores, no makeup**；需要疲惫感时再加 **Only a subtle hint of fatigue in his eyes**（blank 待机脸角色整句省略）
4. 一句话气质锚（the face of a man maintained by systems 式）
5. 服装：色号嵌入叙述 + 结构词精确（no shoulder padding / sleeves finishing at the wrist so a slice of knit cuff shows）+ **材质方向由身份定**（engineering-clean not stylish / creator-worn / worn oversized——方向相反但都防油）
6. 标志装备写死：appear identical in every panel — they are his signature；**背面视角写可见形态**（如后颈处耳机线呈细暗带）
7. 情绪级电影参考（After Yang (2021) 的 quiet melancholy tech-worker energy 式）
8. Face direction 逐面板写死，且 **Panel 1（FACE FRONT）= 正常表情、看向镜头**（「两阶段神态分工」：四宫格是角色最终参考锚定图，FACE FRONT 用中性自然神态直视镜头；戏剧化瞬间——错愕/看向画外/决定性中间态——只属于 MJ 阶段，MJ 可自由发挥；**角色设定本身即冷面/寡言时，blank 待机脸即其常态神态，不算零表情纠偏**）；视线写成物理落点防漂移；**无脸面板不画眼镜等配饰**
9. AVOID 封杀 AI 东亚脸默认病：no glossy TV-drama skin / no idol pretty-boy features / no large double eyelids / no inconsistent stubble between panels / no heavy dark under-eye bags / no crying or hungover look / no glamour soft lighting
10. 收尾：Photoreal, real film-grade skin texture, **identical character identity across all four panels**

**防油律（油画质否决实测）**：油 = ①蜡光不是油光（额头整片缎光带/鼻尖规则圆高光/颧骨对称柔亮/零毛孔中断）②零颗粒全画面均匀锐利 ③teal-orange 双色分离勾边不断线 ④褶皱太漂亮无使用痕迹 ⑤接触阴影太干净 ⑥「无身份的精致」。防油本质 = 材质真实 + 符合人物身份，**≠做旧**。处方（用于正片/成片；四宫格只取「材质真实+符合身份」内核，不套 rim light／grain／grade）：broken asymmetric highlights / intermittent rim light（只勾局部）/ fine organic film grain / muted desaturated / no teal-orange separation / no over-polished commercial rendering。

**提示词污染律（禁止防御性写法）**：不堆防御性条款——多余的 no-XXX 和过度堆砌的特征都在稀释权重、污染画面质量（实测：同一角色四宫格两版层层加码——先加材质修饰词、再加 no smiling / no theatrical / no surprised 三连防御——质量逐版下降，反不如最初的干净版）。负向清单保持克制浓度（每类只封最可能的错），特征点到为止。**「正常表情」≠零表情**：指角色常态神态（如 a little amused 属正常；错愕中间态才属戏剧化）——不要为执行神态律往零表情方向过度纠偏（冷面角色的 blank 待机脸属其常态，见范式第 8 条例外）。

**锚图类型律**：四宫格参考锚必须用**正面选角照**（定妆照式、像素干净）；决定性瞬间图（动作中间态/回头角度/复杂切光/虚化前景）存在**像素污染**，不进锚定链路——MJ 阶段的瞬间图只做风格与叙事探索。实测：风格化决定性瞬间图当锚跑两版，质量均反不如正面选角照锚的干净版；结论「正面照选角图很稳定，反而好使」。

**双参考四宫格变体**：有部件参考时——{{Image 1}} 只供脸/发/头饰（唯一面部来源，全 panel 面部细节只跟它）；{{Image 2}} 无头服装图只供衣物/鞋袜/包与身材比例，明示 never take or invent a face from it。即部件拼装在四宫格层的落法。

**全量版正主模板**：生产正主=带 REFERENCE ANCHORS 的全量版，完整模板与实例见 `references/fourgrid-full-template.md`——双参考分供+下巴切边无脸+blank 脸+A-pose+全中性棚拍+AVOID 四分类，~500 词。与既定范式一脉（same person 声明/材质方向/标志装备内核不变）。（注：该模板的 AVOID 是实测定稿的**白名单例外**，四类 22 条，**不按上条「提示词污染律」收敛**；其它角色仍按负面卫生层处理。）

**紧凑直出版（展示用）**：直出（无参考锚）时 REFERENCE ANCHORS 整块删除；七段固定骨架约 250 词；同一骨架可出角色对卡（只换标题/脸/衣三段）——「一骨架换角色」，承重句零删。**定位=视频框展示与无参考直出演示专用；生产正主=全量版**。

**LibTV 执行参数**：Lib Image 2.5 Pro（产线正主，2.6 未实测不迁）+ **9:16 + 4K + 极致画质 max**。MJ 线选角照用 mj-v8.2（Style Image V8.2，count 只能 4、ratio 无 21:9）。

### 角色写法五法

1. **影视参考锚定法**：引用电影/游戏给模型文化视觉锚点（如 "The Road (2009) / Snowpiercer (2013) / Medieval peasant levy"），帮助模型理解整体美学方向。参考行从共享底座的Master Reference Library选取。
2. **NOT清单分类组织法**：否定指令按类别分组——FACE: no beard mismatch, no scar on wrong side / BODY: no modern clothing / LIGHT: no fill light, no warm tone / FORMAT: no environment background, no single portrait。纪律遵守负面卫生层（见共享底座）：只针对本角色当前可能出现的错误，不堆通用否定词，不写旧失败记忆。
3. **姿势=心理状态写法**：不写物理位置描述（"手放在腰间"），写角色能量和心理状态（"重心后脚，随意权威的姿态"）。每个panel的姿势反映角色性格。
4. **标志性装备=角色身份**：为角色设计DNA物件——一眼能认出是谁的标志性装备，在参考图中明确锚定。
5. **材质句进设定**（生图规则反哺）：角色设定阶段就写清hero surfaces——句子直接从共享底座的Conditional Material Modules取对应行（布料/金属/皮肤/毛皮），不自造新句。四宫格棚拍光（中性平光·零色彩倾向）正是为了让这些材质在零色彩污染下可读可验证。

### 角色差异化设计方法

同一阵营的多个角色必须有明确的视觉区分：
- 体形差异（矮壮vs瘦高）
- 面部特征差异（疤痕位置/胡须密度/鼻型）
- 护甲差异（材质来源/覆盖范围）
- 武器差异（类型/尺寸/材质）
- 标识物差异（同一标识但佩戴方式不同——如灰布条缠不同手臂、缠绕方式不同）
- 姿态差异（重心/手持武器方式/跟随者vs领头者气质）
- 参考美学差异（引用不同的影视参考）

**差异化前置原则**：角色区分在四宫格阶段一次做完。正片生图阶段只锁不改——正片里角色走样，回四宫格修锚图，不在正片prompt里打补丁。

### 动物/生物角色适配

动物角色（猫/狗/异兽/坐骑等）走同一套4面板流程，差异化维度换成：
- **毛色与花纹分布**（花纹位置写死：如 "left flank patch, right ear black tip"——左右是镜像陷阱，必须明确）
- **体型与比例**（品种锚定 + 具体尺寸词）
- **标志特征**（耳形/瞳色/断尾/项圈/疤——一眼认出的DNA特征）
- **姿态气质**（警觉vs慵懒vs威慑）
- 棚拍规则不变：纯平中性灰背景（#808080）、柔和均匀正面白光（5000K）、低对比、零色彩倾向、仅脚底自然软影
- 材质句换成毛皮/鳞片/羽枝：如 "fur grouped into readable strands, matte response, no plastic sheen"、"scale edges catching grazing light"
- NOT清单按动物改组：FUR/MARKING/PROPORTION/FORMAT，如 "MARKING: no mirrored patch, no eye color drift"

## 分支B：场景参考图（9宫格+场景plate）

场景参考图有两种形态：**9宫格多角度**（展示同一场景的多角度/多时段，做设定总览）和**单张场景plate**（喂视频产线的空景底图）。

### 参考图4原则

1. **色卡融入叙述** — 色号不单独列出，融入描述性段落。如"石墙#B5B0A8"写成"灰褐色石墙"
2. **PHOTO TONE一段压完** — 照片色调/光线/氛围在一段内完整描述，不分散
3. **AVOID精简+场景特定** — NOT清单每条针对本场景可能出现的具体错误，不堆通用否定词。按类别分组
4. **MATERIAL TRUTH** — 材质真实描述，写明每种材质的物理特性（粗糙/光滑/湿润/风化等）

### 9宫格4原则

1. **panel视觉钩子** — 每个panel用1-2句话锚定视觉重点
2. **色卡统一PRESERVE** — 9个panel色调统一，不出现色温跳变
3. **贯穿核心概念** — 9个panel围绕同一场景的核心特征展开
4. **绝对语言** — 用绝对肯定的描述语言，不用"可能""大约""似乎"

### Scene Plate Workflow（场景plate专用·实测验证）

0. **构图签核（写prompt前）**：先定画面骨架——shot size、机身高度（物理词）、镜头光学、构图规则、前景元素、留白配额、焦点落点。hero资产把这3-5个关键词发给用户签核，省整轮重写。
1. **空板规则**：场景参考图刻意**不进人**。人群和动作由后续视频prompt正文生成。带人的底图会把人群冻成静态背景假人，并污染机位（视频模型会抄底图的静止广角构图）。plate prompt里写 `deliberately empty, no people`；底图复用为锚时，同时禁止视频prompt抄它的固定广角构图。
2. **失败点预声明**：写IMAGE prompt文件时，列出最多约10个具体失败点（先硬结构：空间布局/层次/关键地标/光逻辑；后构图：前景可读/留白守住/焦点落点正确）。生成后按清单逐点对账——逐点pass/fail，不许"感觉不对"这种模糊结论。硬结构点挂一票否决，重生成不修补。
3. **复杂空间加俯视图**：楼梯/拐弯/多房间的场景加一张top-down（鸟瞰）plate锚定空间关系。俯视图结构失败超2轮即停——改为在视频prompt里写分步空间调度。
4. **设计先行签核（hero资产）**：新英雄角色/关键道具（非复用现有资产），先发3-5个设计方向关键词（结构/材质/气质）给用户签核，再写完整prompt。实操省2-3轮整图重写。

## 分支C：正片/重绘稳固四层

正片出图（成片帧）、重绘、修图、去脏，一律过稳固四层。四层不可拆分：

1. **Shot & composition layer**：先定画面骨架——shot size、机位高度与角度、光学、构图规则、前景层、留白配额、焦点落点。Clean不等于beautiful——构图平庸的干净图照样是stock感。
2. **Mood & grade layer**：用物理落地情绪——光向/光质/时段/色板/氛围锚。情绪词最多一个当佐料；情绪来自光色构的组合，永不来自堆抽象情绪词。
3. **Material-light layer**：让画面物理可信——hero surfaces、表面响应、光照、曝光、材质分离。
4. **Clean anti-artifact layer + negative hygiene layer**：材质干净受控；avoid词精准不污染。

保留用户的主体、风格和情绪意图。不为"干净"简化想法。**禁用** `8K` / `high resolution` / `ultra realistic` / `sharp details` 这类质量词替代材质物理。

### Required Shot & Composition Pass（写prompt正文前全答）

- **Shot size**：EWS / WS / MWS / MS / MCU / CU / ECU / OTS / Two Shot。场景plate默认EWS或WS。
- **Camera height & angle**：eye level、正面/背面/侧面、俯角、仰角、鸟瞰、虫视、Dutch（只用于刻意不安）。用物理词不用形容词："camera at chest height looking straight down the trail"。
- **Optics**：广角24mm感（前景膨胀、纵深强）、50mm中性、85-200mm压缩；深焦vs浅景深；anamorphic bokeh与水平光斑可选电影签名。
- **构图规则（选1-2个，点名）**：三分法 / 双边对称 / 一点透视中央灭点 / 引导线（路/铁轨/河/小径） / 框中框（门/窗/拱/枝） / 负空间 / 对角线 / 黄金螺旋 / 平面构图。
- **前景层**：点名一个具体前景元素——枝叶/栏杆/雾/玻璃/肩膀/瓦砾。前景给"透过什么在看"的感觉；没有前景层的画面读起来是平的。
- **留白配额**：画面30-50%刻意留空（天空/雾/墙/阴影/水面）。没有呼吸空间的画面没有尺度感也没有孤独感。
- **焦点落点**：画面哪个三分之一处落眼，什么物理元素抓住它（最亮值/最暖色/最锐边/引导线汇聚点）。
- **主体不居中**，除非选了对称规则。主体质量占画面40-60%，永不满幅——除非主体本身就是镜头。

### Required Mood & Grade Pass

情绪用物理落地，逐项决定：
- **光向**：逆/侧/顶/底；由场景内或场景外的具名光源驱动。
- **光质**：hard（锐影、冲突、力量）vs soft（漫射、温柔、回忆）。
- **时段**：golden hour / blue hour / 阴天 / 夜 / 烛光 / 霓虹——时段是最便宜的电影信号。
- **Key level**：high key（开阔、无辜）/ low key（神秘、危险）/ chiaroscuro（戏剧、文艺复兴张力）。
- **色板**：teal & orange / 单色 / 去饱和 / 邻近色 / 互补分裂。点名2-3个具体颜色，不只给色系。
- **氛围锚**：最多一个词——melancholic, tense, epic, serene, sacred, gritty。它只调味，永不替代配方。堆抽象情绪词是禁止的。

### Mood → Recipe 速查卡（场景版）

```text
epic        → EWS, low angle, 50%+ negative space, golden hour or monochrome cold, anamorphic
solitary    → WS, negative space, desaturated, static, silhouette or back-to-camera
danger      → low key, single hard side source, deep shadow, cool tone, tight frame
unease      → Dutch angle, high contrast, claustrophobic frame
poetic      → MS/WS, side angle, soft light, analogous palette, film grain
sacred      → volumetric god rays, top light, symmetry
gritty real → overcast natural light, desaturated, 16mm grain, handheld feel
intimate    → shallow DOF, close-up scale, soft light, warm accent
```

## 共享底座（三分支都必须过的规则）

### Default Prompt Order（分支B/C的正文顺序）

1. 主体、身份、姿势、动作、场景、画幅。
2. **Shot & composition层**：shot size、机位高度/角度、光学、构图规则、前景元素、留白。
3. **Mood & grade层**：光向/光质/时段、key level、色板、一个氛围锚。
4. **Master reference行**：一到两个匹配的摄影指导/电影参考。
5. 风格或媒介（如用户指定）。
6. **Material-light层**：hero surfaces、光行为、表面响应、曝光、接触阴影、光学。
7. **Controlled-detail clean层**：clean rendering、balanced detail、natural texture only、controlled highlights、minimal repeated patterns。
8. **Negative hygiene层**：紧凑精准的avoid块，针对broad artifact / style-drift / anatomy / fake-material。

（分支A四宫格不按此顺序——四宫格是固定棚拍结构：panel布局→棚拍光→角色描述→材质句→NOT清单→参考行。）

### Master Reference Library（参考行库）

电影感prompt以匹配的参考行收尾。参考锚住风格漂移，按画面主特征选，最多2个：

- **Roger Deakins** — 极简自然光、分层空间、暗部细节。雾：Sicario。反乌托邦：Blade Runner 2049。战争：1917。
- **Emmanuel Lubezki** — 超广自然光、诗意手持。荒野：The Revenant, The Tree of Life。
- **Gordon Willis** — 低调琥珀、顶光眼影。权力内景：The Godfather。
- **Vittorio Storaro** — 色彩心理学、动态构图。Apocalypse Now, The Conformist。
- **Christopher Doyle** — 霓虹手持诗、饱和亚洲美学。In the Mood for Love, Hero。
- **Janusz Kamiński** — 纪录片手持、高对比、去饱和。Saving Private Ryan, Schindler's List。
- **Greig Fraser** — 沙漠光、黑暗氛围、大画幅。Dune, The Batman。
- **Hoyte van Hoytema** — IMAX大画幅、冷峻写实。Dunkirk, Interstellar。
- **Wes Anderson / Robert Yeoman** — 完美对称、粉彩色板、平面构图。Grand Budapest Hotel。
- **Zhang Yimou / Zhao Fei** — 色块象征、对称院落。Raise the Red Lantern, Hero。

规则：`Reference: [film (year)] or [DP name]` — 一行，匹配画面核心特征（雾→Sicario；沙漠→Dune；霓虹雨→BR2049；烛光→Barry Lyndon；纪念碑式对称→Grand Budapest）。四宫格用影视参考锚定整体美学方向，同一库选取。

### Handbook Digestion Rules（手册素材进口纪律）

1. **禁洗衣单否定**。手册式"完整负面提示词"（20+ 无甄别堆词）禁止；负面卫生层永远优先（安全默认块 17 项属宽泛可复用类，不在此列）。负面保持短、准、针对当前风险。
2. **禁质量布尔**。`8K` / `ultra detailed` / `photorealistic` / `maximum dynamic range` 不是材质物理，是噪音。用下方风险词替换表。
3. **静帧禁运镜**。Dolly、pan、tracking、crane、whip、speed ramp是视频词汇。静帧只允许运动**痕迹**（motion blur、speed streaks）且须刻意设计。
4. **禁裸细节词**。`texture` / `detailed` / `weathered` 单独出现无效；路由进material-light句（hero surfaces + 行为）。
5. **情绪词是佐料不是结构**。最多一个氛围词；配方是光+色板+构图。

### Risky Phrase Replacements（风险词替换表）

加长度之前先做替换（本表为唯一源，references不维护副本）：

| 替换 | 为 |
|---|---|
| `ultra detailed` | `balanced detail` |
| `hyper detailed` | `selective fine detail` |
| `insanely detailed` | `realistic detail only` |
| `micro detail everywhere` | `detail concentrated only on meaningful surfaces` |
| `highly textured rendering` | `controlled material rendering` |
| `wet glossy` | `subtle reflections with strict wet/dry boundaries` |
| `glossy reflective` | `controlled highlights and roughness-correct reflections` |
| `cinematic bokeh background` | `clean blurred background` |
| `dark atmospheric background` | `smooth dark tones with low texture background` |
| `beautiful lighting` | `motivated key light, controlled bounce, protected highlight texture` |
| `realistic texture` | `physically distinct material response with natural texture only` |
| `no blur` | `sharp hero silhouette with clean intentional depth of field` |
| `no clutter` | `clean negative space and organized background shapes` |
| `no extra people` | `single clearly framed subject, empty surrounding space` |
| `no weapon` | `empty relaxed hands visible, no held objects`（仅当武器确实可能出现） |
| `no old blue-purple shadow glow` | `neutral shadow color with controlled cool rim light only on edges` |
| `no dirty face marks` | `clean natural skin planes, subtle pores only where visible` |
| `no text everywhere` | `plain background with protected blank areas` |
| `cinematic`（裸词） | 真配方：具名光学+时段+grade+参考行 |

### Conditional Material Modules（按需挂载）

只加匹配画面的模块：
- 人脸/肖像：`natural facial planes, matte skin with soft specular highlights, subtle pores and peach fuzz only where visible, clean eye highlights, no waxy gloss, no dirty pore noise`（四宫格与正片人像共用）
- 布料/服装：`geometry-aware weave or knit structure, fibers following folds, grazing light revealing raised texture, no flat printed texture`（四宫格服装与正片共用）
- 金属/武器/机械：`roughness variation, worn edges catching narrow anisotropic highlights, oxidized or matte flats absorbing light, no uniform chrome gloss`（四宫格装备与正片共用）
- 毛皮/鳞片/羽枝（动物）：`fur grouped into readable strands, matte response, no plastic sheen` / `scale edges catching grazing light`（四宫格动物与正片动物共用）
- 玻璃/水/光面产品：`strict reflection boundaries, distance- and roughness-correct reflections, transparent or glossy surfaces only where physically motivated, no milky global mirror floor`
- 石材/陶瓷/建筑：`matte porous response, chipped or worn edges only where exposed, contact shadows in seams, no random dirty speckle`
- 湿街/雨：`strict dry/wet boundaries, dry asphalt stays dark and absorbing, shallow puddles carry controlled specular reflections, no global wetness`
- 暗部/黑背景：`smooth dark tones, readable shadow floor, clean value separation, low texture background, controlled rim light, no noisy bokeh`
- 幻想/密概念图：`large readable shape groups, detail reserved for focal architecture and hero props, clean atmospheric depth, no repeated micro ornaments`
- 雾/薄雾场景：`layered depth through fog (thin near camera, wall-like in distance), large shape groups half-swallowed, motivated diffuse light, no flat white fog wall, no muddy fog`
- 水墨/油画/NPR：`intentional brush edges, clean negative space, controlled pigment texture, readable silhouette, no random speckle, no muddy texture buildup`
- 产品/海报/封面：`clean silhouette, protected logo/text area, polished spacing, smooth gradients, realistic detail only on hero surface, premium clean finish`

### Negative-Prompt Hygiene（负面卫生·三分支统一）

只要prompt含 `Avoid` / `Negative prompt` / `no ...` 列表就过这层。

核心规则：**负面槽不是旧失败的记忆库**。它只是紧凑的约束槽，装无法用正向可见事实更好表达的宽泛失败类。

1. 先正向锁。写 `no X` 前先问：应该可见地出现什么。
2. 负面保持宽泛可复用：artifact类、多肢体/多物件失败、风格漂移、文字/水印、材质假感、构图杂乱。
3. 不在负面块里点名旧失败道具、角色、地点、颜色、动作、风格。旧特定负面会污染新图。
4. 避免点名不属于目标镜头的不太可能名词。被禁对象本来不太可能出现，描述它反而可能召唤它。
5. 必要负面只留在约束槽，永不散落在正向prompt里。
6. 一行紧凑块优于长洗衣单。太多负面稀释正向画面并制造联想。

**avoid块唯一源**：默认块（17项）与窄块（7项）以本节为准；references各文件的Avoid模板=本块按场景裁剪+特化增补，基项不重抄另立版本。

安全默认avoid块：

```text
Avoid: dirty texture buildup, random micro-pattern noise, hidden watermark-like marks, ghost texture, latent artifacts, muddy shadows, noisy bokeh, low-contrast residual textures, over-sharpened grime, uniform plastic gloss, pasted-on texture, milky reflections, clipped highlights, crushed blacks, dirty AO halos, malformed anatomy when people are present, stray text or logo unless requested.
```

能用窄块就用窄块：

```text
Avoid: ghost texture, latent artifacts, hidden watermark-like marks, repeated micro-pattern noise, muddy shadows, noisy bokeh, pasted-on texture.
```

## 互哺协议（四宫格↔生图·相辅相成）

四宫格和生图不是两条独立产线，是一根链条的两端。互相优化的机制如下，写prompt时主动执行：

### 四宫格 → 生图（正向喂给）

1. **棚拍光=材质可读性设计**。四宫格的中性平底灰底+柔和均匀正面白光（中性光律），目的就是让材质与轮廓在零色彩污染下可读可验证——正片挂这张锚图时，不带任何色调倾向，模型抄的是干净的材质真相；调色交给场景参考图承担。
2. **无脸panel=编辑接口**。底左BODY FRONT (NO FACE)刻意无脸，是给后续重绘/换表情/接戏留的接口。
3. **色卡跨文件一致性**（硬协议）：**角色参考图（四宫格）**保留色号（如 #4A4540）供精确锁色（色号嵌入叙述，不另立色卡清单）；**场景参考图**按分支B原则1把色号化成描述性语言，两者不混用；正片/CLIP提示词取消色号，改描述性语言（"炭灰色粗呢大衣"）；同一角色/场景在参考图和正片里的色卡描述必须一致，跨文件核对。冷色调场景100%冷色零暖色；暖色调场景暖光主调但需冷色平衡。
4. **角色一致性锚传递**。正片生图prompt里角色出场=挂四宫格产出做identity lock，正文写 "consistent with the attached character sheet"类锚句。锚图在手，正片不重写角色描述长段——锁，不重复定义。

### 生图 → 四宫格（反向反哺）

5. **材质句进设定**（见角色写法五法第5条）。生图的material-light句直接复用到四宫格，棚拍光就是验证这些句子的测试台。
6. **负面卫生统一NOT清单**。四宫格NOT清单与正片avoid块同源同纪律：分类分组、只针对当前风险、禁旧失败记忆、一行紧凑。
7. **风险词替换进四宫格**。四宫格里同样禁 `ultra detailed` 质量词，改材质物理句。
8. **失败点对账法共用**。四宫格也预声明fail-points再生成再逐点对账（见质检清单）。

### 闭环规则

- **正片角色走样 → 回四宫格修锚图 → 正片重跑**。不在正片prompt里给角色打补丁（补丁漂移，锚图不漂移）。
- **新角色开工顺序**：设计方向签核（3-5关键词）→ 四宫格锚图 → 场景图 → 正片挂锚。顺序不可倒。

## Output Shape

**双语输出（所有生图提示词分支）**：先给英文 Prompt 主稿，再给完整中文翻译（输出顺序：英文 Prompt → AVOID/NOT → 中文翻译）。中文翻译必须逐段覆盖英文 Prompt 与 AVOID/NOT，不摘要、不省略；标签、色号、参考锚点保留原样。诊断/迭代说明可只给中文，但其中的 Rewritten prompt 与 Avoid 仍出英文 + 完整中文翻译。

### 角色四宫格版

```text
Prompt:
[角色身份+影视参考锚定]
[4面板布局：FACE FRONT / FACE SIDE / BODY FRONT (NO FACE) / BACK·下排到鞋完整（P4 从头到鞋，P3 刻意切头）]
[棚拍规则：#808080 平底中性灰+5000K 均匀正面白光+低对比+仅脚底软影·零冷暖倾向；thin gutters+角上小标签·无粗框无标题横幅]
[每panel：姿势=心理状态 + 标志性装备]
[材质句：hero surfaces按模块挂载]
[角上标签文案：FACE FRONT / FACE SIDE / BODY FRONT / BACK]

NOT:
[FACE / BODY / LIGHT / FORMAT 分类清单，场景特定]

中文翻译：
[以上 Prompt 与 NOT 的完整中文翻译]
```

### 场景参考图版（9宫格）

**场景版同样必须出中文翻译：英文 Prompt + AVOID 之后，完整中文翻译不可省。**

```text
Prompt:
[场景核心概念一段压完：空间+材质+PHOTO TONE]
[9 panel各自1-2句视觉钩子，色卡融入叙述]
[材质TRUTH句]
Reference: [匹配DP或电影]

AVOID:
[场景特定分类NOT清单]

中文翻译：
[以上 Prompt 与 AVOID 的完整中文翻译]
```

### 正片/重绘版

```text
Prompt:
[主体/动作/场景]
[shot & composition层：size、高度、光学、规则、前景、留白]
[mood & grade层：光向/光质/时段、色板、一个氛围词]
[material-light层]
[controlled-detail clean层]
[identity lock行：consistent with the attached character sheet（有锚图时）]
Reference: [匹配电影或DP]

Avoid:
[精准负面块]

中文翻译：
[以上 Prompt 与 Avoid 的完整中文翻译]
```

### 诊断/迭代版

```text
Composition + mood + material + dirty-risk + negative diagnosis:
- Frame skeleton (size/height/optics/rule/foreground/negative space/focal landing):
- Mood recipe (light/palette/timing, one anchor word):
- Missing material controls:
- Risk words:
- Negative contamination risk:
- Risk surfaces/background:
- Cleanup strategy:

Rewritten prompt:
...

Avoid:
...

中文翻译：
[Rewritten prompt 与 Avoid 的完整中文翻译]
```

## 质检清单

### 角色四宫格质检

- [ ] 是否为4面板character sheet格式？（不是单张立绘！）
- [ ] Panel 1 是否正常表情、看向镜头？（戏剧化瞬间属于MJ阶段，不进四宫格；冷面角色的 blank 待机脸视为常态）
- [ ] 参考锚是否为正面选角照？（决定性瞬间图=像素污染，禁入）
- [ ] NOT清单与特征描述是否保持克制浓度？（防御性堆砌=污染）
- [ ] 4面板布局是否正确？（正面脸/侧面脸/正面身无脸/背面身）
- [ ] 棚拍是否全中性？（#808080 平底+5000K 均匀正面光+低对比+零冷暖倾向+仅脚底软影）
- [ ] 框是否轻？（thin gutters+角上小标签，无粗边框/嵌套框/标题横幅）
- [ ] 底左panel是否刻意无脸？
- [ ] 同一阵营多角色是否有明确视觉区分？
- [ ] 动物角色：毛色花纹分布是否写死左右？（镜像陷阱）
- [ ] 材质句是否挂载？（布料/金属/毛皮按模块）
- [ ] 色卡是否融入叙述而非单独列出？
- [ ] NOT清单是否分类且针对本角色？
- [ ] 影视参考是否标注？
- [ ] 角上标签文案是否齐全（FACE FRONT / FACE SIDE / BODY FRONT / BACK）？
- [ ] 生成后是否按fail-points逐点对账？

### 场景参考图质检

- [ ] 色卡是否9 panel统一无跳变？
- [ ] 是否用绝对语言？
- [ ] plate是否空板（deliberately empty, no people）？
- [ ] 构图签核是否完成（hero资产）？
- [ ] 失败点清单是否预声明且逐点对账？
- [ ] AVOID是否场景特定非通用堆词？
- [ ] 复杂空间是否加俯视图或改写空间调度？

### 正片/重绘质检（稳固四层分支）

- [ ] 稳固四层全过了吗（构图/光色/材质/防脏，一层不缺）？
- [ ] Required Shot & Composition Pass全答了吗（size/机位高度/光学/构图规则/前景层/留白配额/焦点落点）？
- [ ] Required Mood & Grade Pass全答了吗（光向/光质/时段/key level/色板/一个氛围锚）？
- [ ] 质量词清零了吗（8K/ultra detailed/sharp details→材质物理句）？
- [ ] 风险词替换表跑了吗（beautiful lighting/realistic texture等→物理句）？
- [ ] 有锚图时identity lock行挂了吗（consistent with the attached character sheet）？
- [ ] 负面块紧凑且只针对当前风险吗（无旧失败记忆、无不太可能名词）？
- [ ] 生成后按fail-points逐点对账了吗（硬结构点一票否决）？

## References

- Read `references/clean-prompt-recipes.md` when doing a substantial prompt rewrite, building a prompt batch, diagnosing a dirty output, or adapting the material-clean layer to portraits, dark scenes, fantasy scenes, posters, or product images.
- Read `references/negative-prompt-hygiene.md` when a request includes a negative prompt, many `no ...` constraints, a failed-output retry, old project contamination, or any prompt where denied words may summon unwanted content.
- Read `references/fourgrid-full-template.md` when producing a character four-grid: the production 全量版 template (dual reference split, chin-cut face-less panel, blank standby face, A-pose, neutral studio), two measured sample cards, and the load-bearing sentence list.

## Changelog

- v5.8 (1217)：LibTV MJ 参数改 V8.2；诊断/迭代分支的 Rewritten prompt 与 Avoid 保留双语（诊断说明可只中文）。
- v5.7 (1216)：把双语硬规则提到技能顶部，并在场景参考图版分支重复声明——场景版也不得只出英文。
- v5.6 (1216)：Output Shape 三个生图分支示例都补上中文翻译块；场景版同样必须给中文翻译。
- v5.5 (1216)：Output Shape 增加双语输出规则——所有生图提示词出英文主稿 + 完整中文翻译。
- v5.4：当前版本——技能更名为 `z-gpt`（原 `ksrgpt`），标题与描述前缀同步；内容未变。
- v5.3：冲突清理：棚拍旧句（单侧逆光/冷钢蓝）归并到中性光律；下排全身纪律改为「到鞋完整、P3 切头」；神态律补冷面 blank 例外；色号指代收窄（角色保码／场景去码）；替换表行数对齐；References 补全第三个附件；防油处方标注适用面；质检标签口径对齐。
- v5.2：全量版正主模板 + 中性光律/轻框律 + 两阶段神态分工/提示词污染/锚图类型三律 + 场景九宫格 + 正片稳固四层。更早内部版本史存档于内部导出包。
