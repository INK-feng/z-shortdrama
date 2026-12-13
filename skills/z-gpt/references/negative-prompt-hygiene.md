# Negative Prompt Hygiene For IM2

Use this reference when an IM2 prompt contains `Avoid`, `Negative prompt`, `no ...`, old failed-output descriptions, or a long blacklist.

## Principle

Negative words are not neutral. They still put concepts into model attention. A negative block should suppress broad failure classes, not teach the model a gallery of unwanted things.

Use this order:

```text
positive visible target -> material/lighting proof -> clean rendering layer -> compact current-risk avoid block
```

Never use this order:

```text
old failure memory -> long no-list -> weak positive prompt
```

## Keep

Good negatives are broad, reusable, and likely:

- artifact class: `ghost texture`, `latent artifacts`, `hidden watermark-like marks`, `repetitive micro-pattern noise`;
- anatomy/structure failure when people or creatures are present: `malformed anatomy`, `extra fingers`, `melted hands`, `asymmetric eyes`;
- material fake-look: `uniform plastic gloss`, `pasted-on texture`, `milky reflections`, `dirty AO halos`;
- exposure failure: `clipped highlights`, `crushed blacks`, `muddy shadows`;
- composition clutter: `extra subjects`, `unrequested props`, `stray text`, `watermark`.

## Remove Or Convert

Bad negatives are old, specific, or more vivid than the positive prompt:

- old project props, enemies, weapons, locations, colors, palettes, failed styles;
- `not like before`, `no longer`, `instead of the previous image`, `do not make it like X`;
- a forbidden noun that is not naturally likely in the target shot;
- repeated versions of the same constraint;
- negatives that contradict the positive style or material layer.

Conversion rule:

```text
bad negative -> positive visible state + optional broad failure avoid
```

Examples:

完整转换表（现 19 行）以SKILL.md「Risky Phrase Replacements」为唯一源——本文件曾维护 16 行三列副本，措辞与正文漂移（no weapon/no blur/no clutter各有两版），早期清理时删除，独有 3 行已并入正文主表（16+3=19）。转换规则公式不变：

```text
bad negative -> positive visible state + optional broad failure avoid
```

Optional avoid兜底项随正文主表用，不再单列。

## IM2 Avoid Block Templates

通用块以SKILL.md负面卫生层为唯一源（默认块17项/窄块7项），不再维护副本。以下场景模板=默认块按场景裁剪+场景特化项，基项以正文为准：

### Portrait / character

```text
Avoid: malformed anatomy, melted hands, extra fingers, asymmetric eyes, facial artifact marks, waxy skin, dirty pore noise, ghost texture, latent artifacts, stray text or watermark.
```

### Dark scene

```text
Avoid: muddy shadows, crushed blacks, noisy bokeh, background artifacts, dirty AO halos, ghost texture, latent artifacts, hidden watermark-like marks.
```

### Product / poster

```text
Avoid: faux watermark, hidden lettering, stray text unless requested, clipped highlights, milky reflections, pasted-on texture, dirty texture buildup, random micro-pattern noise.
```

### Dense fantasy / concept art

```text
Avoid: repeated micro ornaments, random tiny symbols, dirty texture buildup, hidden marks, ghost texture, latent artifacts, muddy background noise, identical roughness across all surfaces.
```

## Retry From A Dirty Output

原则：不写 `remove the dirty marks from the previous image`——负面指令改不掉已脏的渲染。clean-slate重生成模板唯一留存于 `clean-prompt-recipes.md` 的「Cleanup rewrite pattern for a dirty output」，直接取用。

## Final Check

Before finalizing, answer:

1. Is the desired image stronger than the avoid block?
2. Does every negative target a current likely risk?
3. Did any negative mention an old failure or project-specific noun?
4. Can a negative be replaced with a positive visible state?
5. Is the avoid block short enough to avoid attention dilution?
