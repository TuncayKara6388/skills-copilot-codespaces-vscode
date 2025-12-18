export interface Store {
  id: number
  code: string
  name: string
  location?: string
  is_active: number
  created_at: string
}

export interface User {
  id: number
  username: string
  password?: string
  full_name: string
  role: 'admin' | 'merkez' | 'magaza'
  store_id?: number
  is_active: number
  created_at: string
  store_name?: string
}

export interface RawMaterial {
  id: number
  erp_code: string
  name: string
  unit: string
  current_stock: number
  created_at: string
}

export interface Product {
  id: number
  erp_code: string
  barcode?: string
  name: string
  package_size: number
  unit: string
  raw_material_id?: number
  production_line?: 'Yaka1' | 'Yaka2' | 'El işçiliği'
  coefficient: number
  is_active: number
  created_at: string
  raw_material_name?: string
}

export interface Order {
  id: number
  order_number: string
  user_id: number
  store_id: number
  status: 'beklemede' | 'onaylandi' | 'uretimde' | 'tamamlandi'
  order_date: string
  approved_by?: number
  approved_at?: string
  notes?: string
  user_name?: string
  store_name?: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  quantity: number
  last_week_sales: number
  current_stock: number
  product_name?: string
  product_barcode?: string
  package_size?: number
}

export interface ProductionSummary {
  id: number
  summary_number: string
  production_date: string
  created_by: number
  status: 'planlandı' | 'üretimde' | 'tamamlandı'
  created_at: string
  creator_name?: string
  items?: ProductionSummaryItem[]
}

export interface ProductionSummaryItem {
  id: number
  summary_id: number
  raw_material_id: number
  production_line: string
  total_kg: number
  raw_material_name?: string
}

export interface OrderEntryRow {
  product_id: number
  barcode?: string
  name: string
  last_week_sales: number
  current_stock: number
  quantity: number
  package_size: number
}

export interface ProductionCalculation {
  raw_material_id: number
  raw_material_name: string
  production_line: string
  total_kg: number
  products: Array<{
    product_name: string
    quantity: number
    kg: number
  }>
}
