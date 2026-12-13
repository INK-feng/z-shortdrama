/** Host half of the 短剧产线 bundle: registers the bundled skills. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const PACKAGE_DIR = fileURLToPath(new URL('.', import.meta.url))
const SKILLS_DIR = join(PACKAGE_DIR, 'skills')

export const inject = ['skills']

function readFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text)
  if (!match) return { fields: {}, body: text }
  const fields = {}
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z0-9_-]+):[ \t]*(.*)$/.exec(line)
    if (!pair) continue
    let value = pair[2].trim()
    const quoted =
      value.length > 1 &&
      ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))
    if (quoted) value = value.slice(1, -1)
    fields[pair[1]] = value
  }
  return { fields, body: text.slice(match[0].length) }
}

export function apply(ctx) {
  if (!existsSync(SKILLS_DIR)) return
  for (const entry of readdirSync(SKILLS_DIR)) {
    const directory = join(SKILLS_DIR, entry)
    if (!statSync(directory).isDirectory()) continue
    const file = join(directory, 'SKILL.md')
    if (!existsSync(file)) continue
    const { fields, body } = readFrontmatter(readFileSync(file, 'utf8'))
    const name = fields.name
    const description = fields.description
    if (!name || !description) {
      ctx.logger?.warn?.(`z-shortdrama: skipped ${entry}: SKILL.md needs name and description`)
      continue
    }
    ctx.effect(() =>
      ctx.skills.register({
        name,
        description,
        content: body,
        source: 'custom',
        path: file,
        resourceBase: { kind: 'directory', path: directory },
      }),
    )
  }
}
