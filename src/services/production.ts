import { db } from './db'
import type { Order, Product, ProductionCalculation } from '../types'

export class ProductionService {
  async calculateProduction(orderIds: number[]): Promise<ProductionCalculation[]> {
    const calculations = new Map<
      string,
      {
        raw_material_id: number
        raw_material_name: string
        production_line: string
        total_kg: number
        products: Array<{ product_name: string; quantity: number; kg: number }>
      }
    >()

    for (const orderId of orderIds) {
      const order = await db.getOrderWithItems(orderId)
      if (!order || !order.items) continue

      for (const item of order.items) {
        const products = await db.getProducts()
        const product = products.find((p) => p.id === item.product_id)

        if (!product || !product.raw_material_id || !product.production_line) {
          console.warn(`Product ${item.product_id} not properly configured`)
          continue
        }

        const key = `${product.raw_material_id}-${product.production_line}`

        const kg = (item.quantity * product.package_size * product.coefficient) / 1000

        if (!calculations.has(key)) {
          calculations.set(key, {
            raw_material_id: product.raw_material_id,
            raw_material_name: product.raw_material_name || '',
            production_line: product.production_line,
            total_kg: 0,
            products: [],
          })
        }

        const calc = calculations.get(key)!
        calc.total_kg += kg

        const existingProduct = calc.products.find(
          (p) => p.product_name === product.name
        )

        if (existingProduct) {
          existingProduct.quantity += item.quantity
          existingProduct.kg += kg
        } else {
          calc.products.push({
            product_name: product.name,
            quantity: item.quantity,
            kg,
          })
        }
      }
    }

    return Array.from(calculations.values()).sort((a, b) => {
      if (a.production_line < b.production_line) return -1
      if (a.production_line > b.production_line) return 1
      return a.raw_material_name.localeCompare(b.raw_material_name, 'tr')
    })
  }

  async createProductionSummary(
    productionDate: string,
    createdBy: number,
    orderIds: number[]
  ): Promise<number> {
    const calculations = await this.calculateProduction(orderIds)

    const summaryId = await db.createProductionSummary(
      {
        production_date: productionDate,
        created_by: createdBy,
        status: 'planlandı',
      },
      calculations.map((calc) => ({
        raw_material_id: calc.raw_material_id,
        production_line: calc.production_line,
        total_kg: calc.total_kg,
      }))
    )

    for (const orderId of orderIds) {
      await db.updateOrderStatus(orderId, 'uretimde')
    }

    return summaryId
  }
}

export const productionService = new ProductionService()
