const ts = require('typescript')
const fs = require('node:fs')
const lessons = require('./lessons.cjs').map(([, lang,,, code]) => ({ lang, code }))
for (const file of fs.readdirSync('lessons-advanced').filter(f => f.endsWith('.cjs')).sort()) {
  lessons.push(...require('./lessons-advanced/' + file))
}

// Each editor is an isolated module. External packages and project imports
// are boundaries, so only check syntax and unresolved local names.
const files = new Map()
lessons.forEach(({ lang, code }, i) => {
  if (!/^(HTML|CSS)$/.test(lang)) files.set('lesson' + (i + 1) + '.tsx', code)
})
const options = {
  target: ts.ScriptTarget.ESNext, jsx: ts.JsxEmit.Preserve,
  moduleDetection: ts.ModuleDetectionKind.Force, types: [],
  noResolve: true, skipLibCheck: true
}
const host = ts.createCompilerHost(options)
const read = host.readFile
host.readFile = file => files.get(file) ?? read(file)
const program = ts.createProgram([...files.keys()], options, host)
const errors = program.getSyntacticDiagnostics()
for (const file of files.keys()) {
  const diagnostics = program.getSemanticDiagnostics(program.getSourceFile(file))
  errors.push(...diagnostics.filter(d => [2304, 2552, 2503, 2580, 2582, 2593, 2686].includes(d.code)))
}
if (errors.length) {
  console.error(ts.formatDiagnostics(errors, host))
  process.exitCode = 1
} else {
  console.log('Context PASS (' + files.size + ' JS/TS snippets)')
}
