import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.resolve(__dirname, 'src/data/portfolio.json')
const DOCUMENTS_DIR = path.resolve(__dirname, 'public/documents')
const ALLOWED_FOLDERS = new Set(['projets', 'veille', 'autres', 'cv', 'synthese'])
const MAX_JSON_BYTES = 5 * 1024 * 1024
const MAX_UPLOAD_BYTES = 35 * 1024 * 1024

function readBody(req, limitBytes) {
  return new Promise((resolve, reject) => {
    let total = 0
    const chunks = []
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > limitBytes) {
        reject(new Error('Payload trop volumineux'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(payload))
}

function listDocuments(dir, baseDir, acc = []) {
  if (!fs.existsSync(dir)) return acc
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      listDocuments(full, baseDir, acc)
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join('/')
      acc.push(`documents/${rel}`)
    }
  }
  return acc
}

function sanitizeFileName(rawName) {
  const base = path.basename(String(rawName || 'fichier'))
  const cleaned = base
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return cleaned || `fichier-${Date.now()}`
}

/**
 * Plugin Vite uniquement actif en développement local (`npm run dev`).
 * Permet à l'interface Studio d'enregistrer `src/data/portfolio.json`
 * et de déposer des fichiers directement dans `public/documents/`.
 */
function portfolioStudioPlugin() {
  return {
    name: 'portfolio-studio-local',
    configureServer(server) {
      server.middlewares.use('/__studio', async (req, res, next) => {
        const urlPath = (req.url || '/').split('?')[0]

        if (req.method === 'GET' && urlPath === '/status') {
          const files = listDocuments(DOCUMENTS_DIR, DOCUMENTS_DIR)
          sendJson(res, 200, { ok: true, files })
          return
        }

        if (req.method === 'POST' && urlPath === '/save') {
          try {
            const raw = await readBody(req, MAX_JSON_BYTES)
            const parsed = JSON.parse(raw)
            if (!parsed || typeof parsed !== 'object' || !parsed.config || !Array.isArray(parsed.projets)) {
              sendJson(res, 400, { ok: false, error: 'Structure de données invalide.' })
              return
            }
            fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
            fs.writeFileSync(DATA_FILE, JSON.stringify(parsed, null, 2) + '\n', 'utf8')
            sendJson(res, 200, { ok: true })
          } catch (err) {
            sendJson(res, 400, { ok: false, error: err.message || 'Erreur lors de la sauvegarde.' })
          }
          return
        }

        if (req.method === 'POST' && urlPath === '/upload') {
          try {
            const raw = await readBody(req, MAX_UPLOAD_BYTES)
            const { folder, fileName, contentBase64 } = JSON.parse(raw)
            if (!ALLOWED_FOLDERS.has(folder)) {
              sendJson(res, 400, { ok: false, error: 'Dossier cible non autorisé.' })
              return
            }
            if (!contentBase64 || typeof contentBase64 !== 'string') {
              sendJson(res, 400, { ok: false, error: 'Contenu du fichier manquant.' })
              return
            }
            const safeName = sanitizeFileName(fileName)
            const targetDir = path.resolve(DOCUMENTS_DIR, folder)
            const targetFile = path.resolve(targetDir, safeName)
            if (!targetFile.startsWith(DOCUMENTS_DIR + path.sep)) {
              sendJson(res, 403, { ok: false, error: 'Chemin interdit.' })
              return
            }
            fs.mkdirSync(targetDir, { recursive: true })
            const buffer = Buffer.from(contentBase64, 'base64')
            fs.writeFileSync(targetFile, buffer)
            sendJson(res, 200, { ok: true, path: `documents/${folder}/${safeName}` })
          } catch (err) {
            sendJson(res, 400, { ok: false, error: err.message || "Erreur lors de l'envoi du fichier." })
          }
          return
        }

        next()
      })
    },
  }
}

// base: './' permet de déployer sur GitHub Pages quel que soit le nom du dépôt.
export default defineConfig({
  plugins: [react(), portfolioStudioPlugin()],
  base: './',
})
