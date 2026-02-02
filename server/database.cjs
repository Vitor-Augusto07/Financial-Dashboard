const Database = require('better-sqlite3')
const path = require('path')

const fs = require('fs')

// Use USER_DATA_PATH env var (passed from Electron) or fallback to __dirname (dev)
const userDataPath = process.env.USER_DATA_PATH || __dirname
const dbPath = path.join(userDataPath, 'expenses.db')

// Ensure directory exists
if (!fs.existsSync(userDataPath)) {
  fs.mkdirSync(userDataPath, { recursive: true })
}
const db = new Database(dbPath)

// Criar tabela de gastos
db.exec(`
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL CHECK(category IN ('fixo', 'parcela', 'variavel')),
    data TEXT NOT NULL,
    descricao TEXT NOT NULL,
    valor REAL NOT NULL,
    parcela_atual INTEGER,
    total_parcelas INTEGER,
    pago INTEGER DEFAULT 0,
    banco TEXT DEFAULT NULL,
    categoria TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// Migrações para colunas novas
try {
  db.exec('ALTER TABLE expenses ADD COLUMN pago INTEGER DEFAULT 0')
} catch (e) {}

try {
  db.exec('ALTER TABLE expenses ADD COLUMN banco TEXT DEFAULT NULL')
} catch (e) {}

try {
  db.exec('ALTER TABLE expenses ADD COLUMN categoria TEXT DEFAULT NULL')
} catch (e) {}

module.exports = db
