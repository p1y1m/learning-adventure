import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'

const root = process.cwd()
const scanTargets = ['src', 'dist', '.github', 'index.html', 'README.md', 'PROGRESS.md', 'CURRICULUM.md', 'package.json', 'vite.config.ts']
const textExtensions = new Set(['.css', '.html', '.js', '.json', '.md', '.mjs', '.ts', '.tsx', '.yml', '.yaml'])
const findings = []
const sensitivePatterns = [
  [/github_pat_|ghp_[a-z0-9]+|-----begin [a-z ]*private key-----/i, 'parece contener un secreto'],
  [/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i, 'parece contener un correo electrónico'],
  [/\/home\/[a-z0-9._-]+\//i, 'contiene una ruta personal local'],
]

function visit(path) {
  if (!existsSync(path)) return
  if (statSync(path).isDirectory()) {
    readdirSync(path).forEach((entry) => visit(join(path, entry)))
    return
  }
  if (!textExtensions.has(extname(path))) return
  const content = readFileSync(path, 'utf8').toLocaleLowerCase('es')
  sensitivePatterns.forEach(([pattern, description]) => {
    if (pattern.test(content)) findings.push(`${relative(root, path)} ${description}`)
  })
}

scanTargets.forEach((target) => visit(join(root, target)))

const sourceFiles = []
function collectSource(path) {
  if (statSync(path).isDirectory()) readdirSync(path).forEach((entry) => collectSource(join(path, entry)))
  else if (['.ts', '.tsx', '.js', '.mjs'].includes(extname(path))) sourceFiles.push(path)
}
collectSource(join(root, 'src'))
const networkPattern = /\b(fetch|xmlhttprequest|websocket|eventsource)\s*\(|\baxios\b/i
sourceFiles.forEach((path) => {
  if (networkPattern.test(readFileSync(path, 'utf8'))) findings.push(`${relative(root, path)} contiene una solicitud de red`)
})

const storageSource = readFileSync(join(root, 'src/lib/storage.ts'), 'utf8')
if (!/preferredName:\s*''/.test(storageSource)) findings.push('El nombre inicial no está vacío')

if (findings.length) {
  console.error(findings.join('\n'))
  process.exitCode = 1
} else {
  console.log('Auditoría de privacidad aprobada: sin nombre predeterminado, rutas personales, secretos ni solicitudes de red en la aplicación.')
}
