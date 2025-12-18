import type {
  Store,
  User,
  RawMaterial,
  Product,
  Order,
  OrderItem,
  ProductionSummary,
  ProductionSummaryItem,
} from '../types'

class DatabaseService {
  private async query<T = any>(sql: string, params: any[] = []): Promise<T> {
    return window.electronAPI.dbQuery(sql, params)
  }

  private async transaction(queries: Array<{ sql: string; params: any[] }>): Promise<any> {
    return window.electronAPI.dbTransaction(queries)
  }

  // Stores
  async getStores(): Promise<Store[]> {
    return this.query<Store[]>('SELECT * FROM stores WHERE is_active = 1 ORDER BY name')
  }

  async createStore(store: Omit<Store, 'id' | 'created_at'>): Promise<void> {
    await this.query(
      'INSERT INTO stores (code, name, location, is_active) VALUES (?, ?, ?, ?)',
      [store.code, store.name, store.location || null, store.is_active]
    )
  }

  async updateStore(id: number, store: Partial<Store>): Promise<void> {
    const fields = []
    const values = []

    if (store.name !== undefined) {
      fields.push('name = ?')
      values.push(store.name)
    }
    if (store.location !== undefined) {
      fields.push('location = ?')
      values.push(store.location)
    }
    if (store.is_active !== undefined) {
      fields.push('is_active = ?')
      values.push(store.is_active)
    }

    if (fields.length > 0) {
      values.push(id)
      await this.query(`UPDATE stores SET ${fields.join(', ')} WHERE id = ?`, values)
    }
  }

  // Users
  async getUsers(): Promise<User[]> {
    return this.query<User[]>(`
      SELECT u.*, s.name as store_name
      FROM users u
      LEFT JOIN stores s ON u.store_id = s.id
      WHERE u.is_active = 1
      ORDER BY u.full_name
    `)
  }

  async createUser(user: Omit<User, 'id' | 'created_at'>): Promise<void> {
    await this.query(
      'INSERT INTO users (username, password, full_name, role, store_id, is_active) VALUES (?, ?, ?, ?, ?, ?)',
      [user.username, user.password, user.full_name, user.role, user.store_id || null, user.is_active]
    )
  }

  async updateUser(id: number, user: Partial<User>): Promise<void> {
    const fields = []
    const values = []

    if (user.full_name !== undefined) {
      fields.push('full_name = ?')
      values.push(user.full_name)
    }
    if (user.role !== undefined) {
      fields.push('role = ?')
      values.push(user.role)
    }
    if (user.store_id !== undefined) {
      fields.push('store_id = ?')
      values.push(user.store_id)
    }
    if (user.is_active !== undefined) {
      fields.push('is_active = ?')
      values.push(user.is_active)
    }

    if (fields.length > 0) {
      values.push(id)
      await this.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values)
    }
  }

  // Raw Materials
  async getRawMaterials(): Promise<RawMaterial[]> {
    return this.query<RawMaterial[]>('SELECT * FROM raw_materials ORDER BY name')
  }

  async createRawMaterial(material: Omit<RawMaterial, 'id' | 'created_at'>): Promise<void> {
    await this.query(
      'INSERT INTO raw_materials (erp_code, name, unit, current_stock) VALUES (?, ?, ?, ?)',
      [material.erp_code, material.name, material.unit, material.current_stock]
    )
  }

  async updateRawMaterial(id: number, material: Partial<RawMaterial>): Promise<void> {
    const fields = []
    const values = []

    if (material.name !== undefined) {
      fields.push('name = ?')
      values.push(material.name)
    }
    if (material.current_stock !== undefined) {
      fields.push('current_stock = ?')
      values.push(material.current_stock)
    }

    if (fields.length > 0) {
      values.push(id)
      await this.query(`UPDATE raw_materials SET ${fields.join(', ')} WHERE id = ?`, values)
    }
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return this.query<Product[]>(`
      SELECT p.*, r.name as raw_material_name
      FROM products p
      LEFT JOIN raw_materials r ON p.raw_material_id = r.id
      WHERE p.is_active = 1
      ORDER BY p.name
    `)
  }

  async createProduct(product: Omit<Product, 'id' | 'created_at'>): Promise<void> {
    await this.query(
      `INSERT INTO products (erp_code, barcode, name, package_size, unit, raw_material_id, production_line, coefficient, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        product.erp_code,
        product.barcode || null,
        product.name,
        product.package_size,
        product.unit,
        product.raw_material_id || null,
        product.production_line || null,
        product.coefficient,
        product.is_active,
      ]
    )
  }

  async updateProduct(id: number, product: Partial<Product>): Promise<void> {
    const fields = []
    const values = []

    if (product.name !== undefined) {
      fields.push('name = ?')
      values.push(product.name)
    }
    if (product.raw_material_id !== undefined) {
      fields.push('raw_material_id = ?')
      values.push(product.raw_material_id)
    }
    if (product.production_line !== undefined) {
      fields.push('production_line = ?')
      values.push(product.production_line)
    }
    if (product.coefficient !== undefined) {
      fields.push('coefficient = ?')
      values.push(product.coefficient)
    }

    if (fields.length > 0) {
      values.push(id)
      await this.query(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`, values)
    }
  }

  // Orders
  async getOrders(storeId?: number): Promise<Order[]> {
    const sql = `
      SELECT o.*, u.full_name as user_name, s.name as store_name
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN stores s ON o.store_id = s.id
      ${storeId ? 'WHERE o.store_id = ?' : ''}
      ORDER BY o.order_date DESC
    `
    return this.query<Order[]>(sql, storeId ? [storeId] : [])
  }

  async getOrderWithItems(orderId: number): Promise<Order | null> {
    const orders = await this.query<Order[]>(
      `SELECT o.*, u.full_name as user_name, s.name as store_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN stores s ON o.store_id = s.id
       WHERE o.id = ?`,
      [orderId]
    )

    if (!orders || orders.length === 0) return null

    const items = await this.query<OrderItem[]>(
      `SELECT oi.*, p.name as product_name, p.barcode as product_barcode, p.package_size
       FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      [orderId]
    )

    return { ...orders[0], items }
  }

  async createOrder(
    order: Omit<Order, 'id' | 'order_date' | 'approved_by' | 'approved_at'>,
    items: Omit<OrderItem, 'id' | 'order_id'>[]
  ): Promise<number> {
    const orderNumber = `ORD-${Date.now()}`

    const queries = [
      {
        sql: 'INSERT INTO orders (order_number, user_id, store_id, status, notes) VALUES (?, ?, ?, ?, ?)',
        params: [orderNumber, order.user_id, order.store_id, order.status, order.notes || null],
      },
    ]

    const result = await this.query(
      'INSERT INTO orders (order_number, user_id, store_id, status, notes) VALUES (?, ?, ?, ?, ?)',
      [orderNumber, order.user_id, order.store_id, order.status, order.notes || null]
    )

    const orderId = (result as any).lastInsertRowid

    for (const item of items) {
      await this.query(
        'INSERT INTO order_items (order_id, product_id, quantity, last_week_sales, current_stock) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.last_week_sales, item.current_stock]
      )
    }

    return orderId
  }

  async updateOrderStatus(
    orderId: number,
    status: Order['status'],
    approvedBy?: number
  ): Promise<void> {
    if (status === 'onaylandi' && approvedBy) {
      await this.query(
        'UPDATE orders SET status = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, approvedBy, orderId]
      )
    } else {
      await this.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId])
    }
  }

  // Production Summaries
  async createProductionSummary(
    summary: Omit<ProductionSummary, 'id' | 'summary_number' | 'created_at'>,
    items: Omit<ProductionSummaryItem, 'id' | 'summary_id'>[]
  ): Promise<number> {
    const summaryNumber = `PROD-${Date.now()}`

    const result = await this.query(
      'INSERT INTO production_summaries (summary_number, production_date, created_by, status) VALUES (?, ?, ?, ?)',
      [summaryNumber, summary.production_date, summary.created_by, summary.status]
    )

    const summaryId = (result as any).lastInsertRowid

    for (const item of items) {
      await this.query(
        'INSERT INTO production_summary_items (summary_id, raw_material_id, production_line, total_kg) VALUES (?, ?, ?, ?)',
        [summaryId, item.raw_material_id, item.production_line, item.total_kg]
      )
    }

    return summaryId
  }

  async getProductionSummaries(): Promise<ProductionSummary[]> {
    return this.query<ProductionSummary[]>(`
      SELECT ps.*, u.full_name as creator_name
      FROM production_summaries ps
      JOIN users u ON ps.created_by = u.id
      ORDER BY ps.production_date DESC
    `)
  }

  async getProductionSummaryWithItems(summaryId: number): Promise<ProductionSummary | null> {
    const summaries = await this.query<ProductionSummary[]>(
      `SELECT ps.*, u.full_name as creator_name
       FROM production_summaries ps
       JOIN users u ON ps.created_by = u.id
       WHERE ps.id = ?`,
      [summaryId]
    )

    if (!summaries || summaries.length === 0) return null

    const items = await this.query<ProductionSummaryItem[]>(
      `SELECT psi.*, r.name as raw_material_name
       FROM production_summary_items psi
       JOIN raw_materials r ON psi.raw_material_id = r.id
       WHERE psi.summary_id = ?`,
      [summaryId]
    )

    return { ...summaries[0], items }
  }
}

export const db = new DatabaseService()
