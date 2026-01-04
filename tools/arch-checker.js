import fs from 'fs'
import path from 'path'
import process from 'process'
let ts = null
async function loadTS() {
  if (ts) return ts
  try {
    const mod = await import('typescript')
    ts = mod.default || mod
  } catch {}
  return ts
}

function walk(dir, exts) {
  const out = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const e of entries) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...walk(p, exts))
    else if (exts.some(ext => e.name.endsWith(ext))) out.push(p)
  }
  return out
}

function pos(sourceFile, node) {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart())
  return { line: line + 1, column: character + 1 }
}

function isExported(node) {
  return !!node.modifiers && node.modifiers.some(m => m.kind === ts.SyntaxKind.ExportKeyword)
}

function inDirs(file, includeDirs) {
  return includeDirs.some(d => file.replace(/\\/g, '/').includes(d.replace(/\\/g, '/')))
}

function checkCompositionOverInheritance(sourceFile, violations) {
  function visit(node) {
    if (ts.isClassDeclaration(node) && node.heritageClauses) {
      for (const hc of node.heritageClauses) {
        if (hc.token === ts.SyntaxKind.ExtendsKeyword) {
          const name = node.name ? node.name.getText(sourceFile) : '<anonymous>'
          const detail = `class ${name} extends ${hc.types[0]?.expression.getText(sourceFile)}`
          const { line, column } = pos(sourceFile, node)
          violations.push({
            rule: '组合优于继承',
            file: sourceFile.fileName,
            line,
            column,
            message: '检测到继承，请倾向组合与依赖注入',
            detail
          })
        }
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
}

function checkInterfacesOverSingletons(sourceFile, violations) {
  const topLevelVars = []
  function visit(node) {
    if (ts.isExportAssignment(node)) {
      if (ts.isNewExpression(node.expression)) {
        const { line, column } = pos(sourceFile, node)
        violations.push({
          rule: '接口优于单例',
          file: sourceFile.fileName,
          line,
          column,
          message: '默认导出实例可能导致单例，建议通过接口与工厂注入',
          detail: node.getText(sourceFile)
        })
      }
    }
    if (ts.isVariableStatement(node) && isExported(node)) {
      for (const d of node.declarationList.declarations) {
        const init = d.initializer
        if (init && ts.isNewExpression(init)) {
          const { line, column } = pos(sourceFile, d)
          violations.push({
            rule: '接口优于单例',
            file: sourceFile.fileName,
            line,
            column,
            message: '导出已实例化对象可能是单例，建议改为接口+工厂',
            detail: d.getText(sourceFile)
          })
        }
      }
    }
    if (node.parent === sourceFile && ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        const name = d.name.getText(sourceFile)
        const initText = d.initializer ? d.initializer.getText(sourceFile) : ''
        topLevelVars.push({ name, decl: d, initText })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  function findSingletonGetter(node) {
    if (ts.isFunctionDeclaration(node) && node.body) {
      for (const ret of node.body.statements) {
        if (ts.isReturnStatement(ret) && ret.expression && ts.isIdentifier(ret.expression)) {
          const id = ret.expression.text
          const t = topLevelVars.find(v => v.name === id)
          if (t) {
            const { line, column } = pos(sourceFile, node)
            violations.push({
              rule: '接口优于单例',
              file: sourceFile.fileName,
              line,
              column,
              message: '检测到模块级状态+getter模式，疑似单例，请注入依赖',
              detail: node.getText(sourceFile)
            })
          }
        }
      }
    }
  }
  ts.forEachChild(sourceFile, findSingletonGetter)
}

function checkExplicitOverImplicit(sourceFile, violations, filePath, includeDirs) {
  if (!inDirs(filePath, includeDirs)) return
  const imported = new Set()
  function collectImports(node) {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause
      if (clause) {
        if (clause.name) imported.add(clause.name.getText(sourceFile))
        const nb = clause.namedBindings
        if (nb && ts.isNamedImports(nb)) {
          for (const el of nb.elements) imported.add(el.name.getText(sourceFile))
        }
        if (nb && ts.isNamespaceImport(nb)) imported.add(nb.name.getText(sourceFile))
      }
    }
    ts.forEachChild(node, collectImports)
  }
  collectImports(sourceFile)

  function checkFunc(node) {
    if ((ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node)) && node.body) {
      const params = new Set(node.parameters.map(p => p.name.getText(sourceFile)))
      const locals = new Set()
      function collectLocals(n) {
        if (ts.isVariableDeclaration(n)) locals.add(n.name.getText(sourceFile))
        ts.forEachChild(n, collectLocals)
      }
      collectLocals(node.body)
      let implicit = null
      function scan(n) {
        if (ts.isIdentifier(n)) {
          const name = n.text
          const isAllCaps = /^[A-Z0-9_]+$/.test(name)
          if (imported.has(name) && !params.has(name) && !locals.has(name) && !isAllCaps) implicit = name
        }
        ts.forEachChild(n, scan)
      }
      scan(node.body)
      if (implicit) {
        const { line, column } = pos(sourceFile, node)
        violations.push({
          rule: '显式优于隐式',
          file: sourceFile.fileName,
          line,
          column,
          message: `函数存在隐式依赖：${implicit}，请通过参数/接口注入`,
          detail: node.getText(sourceFile)
        })
      }
    }
  }
  ts.forEachChild(sourceFile, function visit(n) { checkFunc(n); ts.forEachChild(n, visit) })

  function checkDefaultExport(n) {
    if (ts.isExportAssignment(n)) {
      const { line, column } = pos(sourceFile, n)
      violations.push({
        rule: '显式优于隐式',
        file: sourceFile.fileName,
        line,
        column,
        message: '默认导出降低显式性，建议使用命名导出',
        detail: n.getText(sourceFile)
      })
    }
  }
  ts.forEachChild(sourceFile, function visit2(n) { checkDefaultExport(n); ts.forEachChild(n, visit2) })
}

export async function checkArchitecture(options = {}) {
  const rootDir = options.dir || path.resolve(process.cwd(), 'src')
  const includeDirs = options.includeDirs || ['src/domain', 'src/storage']
  const exts = ['.ts', '.tsx']
  const files = walk(rootDir, exts)
  const violations = []
  const tsMod = await loadTS()
  if (tsMod) {
    ts = tsMod
    const program = ts.createProgram(files, { allowJs: false })
    for (const sf of program.getSourceFiles()) {
      const filePath = sf.fileName
      if (!filePath.replace(/\\/g, '/').includes('/src/')) continue
      checkCompositionOverInheritance(sf, violations)
      checkInterfacesOverSingletons(sf, violations)
      checkExplicitOverImplicit(sf, violations, filePath, includeDirs)
    }
  } else {
    for (const filePath of files) {
      const text = fs.readFileSync(filePath, 'utf8')
      const rel = filePath
      const lines = text.split(/\r?\n/)
      const push = (rule, idx, message, detail) => {
        violations.push({ rule, file: rel, line: idx + 1, column: 1, message, detail })
      }
      const classExt = /class\s+\w+\s+extends\s+\w+/g
      let m
      while ((m = classExt.exec(text))) {
        const idx = text.slice(0, m.index).split(/\r?\n/).length - 1
        push('组合优于继承', idx, '检测到继承，请倾向组合与依赖注入', m[0])
      }
      const exportNew = /export\s+default\s+new\s+\w+/g
      while ((m = exportNew.exec(text))) {
        const idx = text.slice(0, m.index).split(/\r?\n/).length - 1
        push('接口优于单例', idx, '默认导出实例可能导致单例，建议接口+工厂', m[0])
      }
      const exportedNewVar = /export\s+(const|let|var)\s+\w+\s*=\s*new\s+\w+/g
      while ((m = exportedNewVar.exec(text))) {
        const idx = text.slice(0, m.index).split(/\r?\n/).length - 1
        push('接口优于单例', idx, '导出已实例化对象可能是单例，建议改为接口+工厂', m[0])
      }
      const singletonInit = /(let|var)\s+(\w+)\s*=\s*(null|undefined)/
      const sm = singletonInit.exec(text)
      if (sm) {
        const name = sm[2]
        const getter = new RegExp(`function\\s+\\w+\\s*\\([^)]*\\)\\s*{[\\s\\S]*return\\s+${name}`, 'm')
        if (getter.test(text)) {
          const idx = text.slice(0, sm.index).split(/\r?\n/).length - 1
          push('接口优于单例', idx, '检测到模块级状态+getter模式，疑似单例，请注入依赖', sm[0])
        }
      }
      const inIncluded = inDirs(rel, includeDirs)
      if (inIncluded) {
        const importNames = []
        const importRe = /import\s+(?:\{\s*([^}]+)\s*\}|\*\s+as\s+(\w+)|([A-Za-z_$][\w$]*))\s+from\s+['"][^'"]+['"]/g
        while ((m = importRe.exec(text))) {
          if (m[1]) importNames.push(...m[1].split(',').map(s => s.trim().split(' as ')[0]))
          if (m[2]) importNames.push(m[2])
          if (m[3]) importNames.push(m[3])
        }
        const funcRe = /function\s+\w+\s*\([^)]*\)\s*\{[\s\S]*?\}/g
        const arrowRe = /(const|let)\s+\w+\s*=\s*\([^)]*\)\s*=>\s*\{[\s\S]*?\}/g
        const bodies = []
        let fm
        while ((fm = funcRe.exec(text))) bodies.push(fm[0])
        while ((fm = arrowRe.exec(text))) bodies.push(fm[0])
        for (const b of bodies) {
          for (const name of importNames) {
            if (/^[A-Z0-9_]+$/.test(name)) continue
            const useRe = new RegExp(`[^\w]${name}[^\w]`)
            if (useRe.test(b)) {
              push('显式优于隐式', lines.findIndex(l => b.includes(l)), '函数存在隐式依赖，建议通过参数/接口注入', name)
              break
            }
          }
        }
        const defaultExportRe = /export\s+default\s+/m
        if (defaultExportRe.test(text)) {
          const idx = lines.findIndex(l => /export\s+default\s+/.test(l))
          push('显式优于隐式', idx >= 0 ? idx : 1, '默认导出降低显式性，建议使用命名导出', 'export default')
        }
      }
    }
  }
  return {
    summary: { filesAnalyzed: files.length, totalViolations: violations.length },
    violations
  }
}

async function main() {
  const args = process.argv.slice(2)
  const formatIdx = args.indexOf('--format')
  const format = formatIdx >= 0 ? args[formatIdx + 1] : 'pretty'
  const dirIdx = args.indexOf('--dir')
  const dir = dirIdx >= 0 ? args[dirIdx + 1] : path.resolve(process.cwd(), 'src')
  const res = await checkArchitecture({ dir })
  if (format === 'json') {
    process.stdout.write(JSON.stringify(res, null, 2))
  } else {
    const lines = []
    lines.push(`分析文件: ${res.summary.filesAnalyzed}`)
    lines.push(`违规总数: ${res.summary.totalViolations}`)
    for (const v of res.violations) {
      lines.push(`[${v.rule}] ${v.file}:${v.line}:${v.column}`)
      lines.push(`  ${v.message}`)
      lines.push(`  细节: ${v.detail}`)
    }
    process.stdout.write(lines.join('\n'))
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(e => { process.stderr.write(String(e)); process.exit(1) })
}
