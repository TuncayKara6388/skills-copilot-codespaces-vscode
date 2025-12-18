import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import Database from 'better-sqlite3'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

let mainWindow: BrowserWindow | null = null
let db: Database.Database | null = null

const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'Üretim & Sipariş Yönetim Sistemi',
    autoHideMenuBar: true,
  })

  if (VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'production.db')
  db = new Database(dbPath)

  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      location TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'merkez', 'magaza')),
      store_id INTEGER,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (store_id) REFERENCES stores(id)
    );

    CREATE TABLE IF NOT EXISTS raw_materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      erp_code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      unit TEXT DEFAULT 'KG',
      current_stock REAL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      erp_code TEXT UNIQUE NOT NULL,
      barcode TEXT,
      name TEXT NOT NULL,
      package_size INTEGER NOT NULL,
      unit TEXT DEFAULT 'GR',
      raw_material_id INTEGER,
      production_line TEXT CHECK(production_line IN ('Yaka1', 'Yaka2', 'El işçiliği')),
      coefficient REAL DEFAULT 1,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (raw_material_id) REFERENCES raw_materials(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL,
      store_id INTEGER NOT NULL,
      status TEXT DEFAULT 'beklemede' CHECK(status IN ('beklemede', 'onaylandi', 'uretimde', 'tamamlandi')),
      order_date TEXT DEFAULT CURRENT_TIMESTAMP,
      approved_by INTEGER,
      approved_at TEXT,
      notes TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (store_id) REFERENCES stores(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      last_week_sales INTEGER DEFAULT 0,
      current_stock INTEGER DEFAULT 0,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id)
    );

    CREATE TABLE IF NOT EXISTS production_summaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      summary_number TEXT UNIQUE NOT NULL,
      production_date TEXT NOT NULL,
      created_by INTEGER NOT NULL,
      status TEXT DEFAULT 'planlandı' CHECK(status IN ('planlandı', 'üretimde', 'tamamlandı')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS production_summary_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      summary_id INTEGER NOT NULL,
      raw_material_id INTEGER NOT NULL,
      production_line TEXT NOT NULL,
      total_kg REAL NOT NULL,
      FOREIGN KEY (summary_id) REFERENCES production_summaries(id) ON DELETE CASCADE,
      FOREIGN KEY (raw_material_id) REFERENCES raw_materials(id)
    );

    CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
    CREATE INDEX IF NOT EXISTS idx_products_line ON products(production_line);
  `)

  console.log('Database initialized at:', dbPath)
}

app.whenReady().then(() => {
  initDatabase()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (db) {
    db.close()
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// IPC Handlers
ipcMain.handle('db:query', async (_, sql: string, params: any[] = []) => {
  try {
    if (!db) throw new Error('Database not initialized')

    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      const stmt = db.prepare(sql)
      return stmt.all(...params)
    } else {
      const stmt = db.prepare(sql)
      return stmt.run(...params)
    }
  } catch (error: any) {
    console.error('Database error:', error)
    throw error
  }
})

ipcMain.handle('db:transaction', async (_, queries: Array<{ sql: string; params: any[] }>) => {
  try {
    if (!db) throw new Error('Database not initialized')

    const transaction = db.transaction(() => {
      const results = []
      for (const query of queries) {
        const stmt = db.prepare(query.sql)
        results.push(stmt.run(...query.params))
      }
      return results
    })

    return transaction()
  } catch (error: any) {
    console.error('Transaction error:', error)
    throw error
  }
})
