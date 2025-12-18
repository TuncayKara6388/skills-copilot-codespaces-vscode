// Mock Electron API for web browser testing
export const mockElectronAPI = {
  dbQuery: async (sql: string, params: any[] = []): Promise<any> => {
    console.log('Mock DB Query:', sql, params)

    // Mock responses based on SQL query
    if (sql.includes('SELECT') && sql.includes('stores')) {
      return [
        { id: 1, code: 'M001', name: 'Merkez Mağaza', location: 'İstanbul', is_active: 1, created_at: new Date().toISOString() },
        { id: 2, code: 'M002', name: 'Kadıköy Şube', location: 'İstanbul', is_active: 1, created_at: new Date().toISOString() },
      ]
    }

    if (sql.includes('SELECT') && sql.includes('users')) {
      return [
        { id: 1, username: 'admin', full_name: 'Admin User', role: 'admin', store_id: null, is_active: 1, created_at: new Date().toISOString() },
        { id: 2, username: 'magaza1', full_name: 'Mağaza Kullanıcısı', role: 'magaza', store_id: 1, store_name: 'Merkez Mağaza', is_active: 1, created_at: new Date().toISOString() },
      ]
    }

    if (sql.includes('SELECT') && sql.includes('raw_materials')) {
      return [
        { id: 1, erp_code: 'HM001', name: 'Fındık KG', unit: 'KG', current_stock: 500, created_at: new Date().toISOString() },
        { id: 2, erp_code: 'HM002', name: 'Badem KG', unit: 'KG', current_stock: 300, created_at: new Date().toISOString() },
        { id: 3, erp_code: 'HM003', name: 'Fıstık KG', unit: 'KG', current_stock: 200, created_at: new Date().toISOString() },
      ]
    }

    if (sql.includes('SELECT') && sql.includes('products')) {
      return [
        {
          id: 1,
          erp_code: 'P001',
          barcode: '8690000000001',
          name: 'Fındık 250gr',
          package_size: 250,
          unit: 'GR',
          raw_material_id: 1,
          raw_material_name: 'Fındık KG',
          production_line: 'Yaka1',
          coefficient: 0.25,
          is_active: 1,
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          erp_code: 'P002',
          barcode: '8690000000002',
          name: 'Fındık 500gr',
          package_size: 500,
          unit: 'GR',
          raw_material_id: 1,
          raw_material_name: 'Fındık KG',
          production_line: 'Yaka1',
          coefficient: 0.5,
          is_active: 1,
          created_at: new Date().toISOString()
        },
        {
          id: 3,
          erp_code: 'P003',
          barcode: '8690000000003',
          name: 'Badem 250gr',
          package_size: 250,
          unit: 'GR',
          raw_material_id: 2,
          raw_material_name: 'Badem KG',
          production_line: 'Yaka2',
          coefficient: 0.25,
          is_active: 1,
          created_at: new Date().toISOString()
        },
      ]
    }

    if (sql.includes('SELECT') && sql.includes('orders')) {
      return [
        {
          id: 1,
          order_number: 'ORD-1234567890',
          user_id: 2,
          store_id: 1,
          status: 'beklemede',
          order_date: new Date().toISOString(),
          user_name: 'Mağaza Kullanıcısı',
          store_name: 'Merkez Mağaza',
        },
        {
          id: 2,
          order_number: 'ORD-1234567891',
          user_id: 2,
          store_id: 1,
          status: 'onaylandi',
          order_date: new Date().toISOString(),
          user_name: 'Mağaza Kullanıcısı',
          store_name: 'Merkez Mağaza',
          approved_by: 1,
          approved_at: new Date().toISOString(),
        },
      ]
    }

    if (sql.includes('SELECT') && sql.includes('production_summaries')) {
      return []
    }

    // For INSERT/UPDATE operations
    if (sql.includes('INSERT') || sql.includes('UPDATE')) {
      return { lastInsertRowid: Math.floor(Math.random() * 1000), changes: 1 }
    }

    return []
  },

  dbTransaction: async (queries: Array<{ sql: string; params: any[] }>): Promise<any> => {
    console.log('Mock DB Transaction:', queries)
    return queries.map(() => ({ lastInsertRowid: Math.floor(Math.random() * 1000), changes: 1 }))
  },
}

// Inject mock into window object
if (typeof window !== 'undefined') {
  (window as any).electronAPI = mockElectronAPI
}
