import { useState, useEffect } from 'react'
import { Table, Button, InputNumber, message, Card, Input, Select } from 'antd'
import { SaveOutlined, SearchOutlined } from '@ant-design/icons'
import { db } from '../services/db'
import type { Product, OrderEntryRow, User, Store } from '../types'

function OrderEntry() {
  const [products, setProducts] = useState<Product[]>([])
  const [orderData, setOrderData] = useState<OrderEntryRow[]>([])
  const [loading, setLoading] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [users, setUsers] = useState<User[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [selectedUser, setSelectedUser] = useState<number>()
  const [selectedStore, setSelectedStore] = useState<number>()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [productsData, usersData, storesData] = await Promise.all([
        db.getProducts(),
        db.getUsers(),
        db.getStores(),
      ])

      setProducts(productsData)
      setUsers(usersData.filter((u) => u.role === 'magaza'))
      setStores(storesData)

      const rows: OrderEntryRow[] = productsData.map((p) => ({
        product_id: p.id,
        barcode: p.barcode,
        name: p.name,
        package_size: p.package_size,
        last_week_sales: Math.floor(Math.random() * 50),
        current_stock: Math.floor(Math.random() * 100),
        quantity: 0,
      }))

      setOrderData(rows)
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleQuantityChange = (productId: number, value: number | null) => {
    setOrderData((prev) =>
      prev.map((item) =>
        item.product_id === productId ? { ...item, quantity: value || 0 } : item
      )
    )
  }

  const handleSaveOrder = async () => {
    if (!selectedUser || !selectedStore) {
      message.warning('Lütfen kullanıcı ve mağaza seçin')
      return
    }

    const itemsToSave = orderData.filter((item) => item.quantity > 0)

    if (itemsToSave.length === 0) {
      message.warning('Lütfen en az bir ürün için sipariş miktarı girin')
      return
    }

    try {
      await db.createOrder(
        {
          user_id: selectedUser,
          store_id: selectedStore,
          status: 'beklemede',
        },
        itemsToSave.map((item) => ({
          product_id: item.product_id,
          quantity: item.quantity,
          last_week_sales: item.last_week_sales,
          current_stock: item.current_stock,
        }))
      )

      message.success('Sipariş başarıyla kaydedildi')

      setOrderData((prev) => prev.map((item) => ({ ...item, quantity: 0 })))
    } catch (error) {
      message.error('Sipariş kaydedilirken hata oluştu')
      console.error(error)
    }
  }

  const filteredData = orderData.filter(
    (item) =>
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.barcode?.toLowerCase().includes(searchText.toLowerCase())
  )

  const columns = [
    {
      title: 'Barkod',
      dataIndex: 'barcode',
      key: 'barcode',
      width: 150,
    },
    {
      title: 'Ürün Adı',
      dataIndex: 'name',
      key: 'name',
      width: 300,
    },
    {
      title: 'Gramaj',
      dataIndex: 'package_size',
      key: 'package_size',
      width: 100,
      render: (val: number) => `${val} GR`,
    },
    {
      title: 'Son Hafta Satış',
      dataIndex: 'last_week_sales',
      key: 'last_week_sales',
      width: 150,
      align: 'right' as const,
    },
    {
      title: 'Kalan Stok',
      dataIndex: 'current_stock',
      key: 'current_stock',
      width: 120,
      align: 'right' as const,
    },
    {
      title: 'Sipariş Miktarı',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 150,
      render: (_: any, record: OrderEntryRow) => (
        <InputNumber
          min={0}
          value={record.quantity}
          onChange={(val) => handleQuantityChange(record.product_id, val)}
          style={{ width: '100%' }}
        />
      ),
    },
  ]

  const totalItems = orderData.filter((item) => item.quantity > 0).length
  const totalQuantity = orderData.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Sipariş Girişi</h1>

      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 4, fontSize: 12 }}>Kullanıcı</div>
            <Select
              placeholder="Kullanıcı seçin"
              style={{ width: '100%' }}
              value={selectedUser}
              onChange={setSelectedUser}
            >
              {users.map((user) => (
                <Select.Option key={user.id} value={user.id}>
                  {user.full_name}
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 4, fontSize: 12 }}>Mağaza</div>
            <Select
              placeholder="Mağaza seçin"
              style={{ width: '100%' }}
              value={selectedStore}
              onChange={setSelectedStore}
            >
              {stores.map((store) => (
                <Select.Option key={store.id} value={store.id}>
                  {store.name}
                </Select.Option>
              ))}
            </Select>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ marginBottom: 4, fontSize: 12 }}>Ara</div>
            <Input
              placeholder="Ürün adı veya barkod"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            onClick={handleSaveOrder}
            disabled={totalItems === 0 || !selectedUser || !selectedStore}
          >
            Siparişi Kaydet
          </Button>
        </div>

        {totalItems > 0 && (
          <div
            style={{
              marginTop: 12,
              padding: 8,
              background: '#e6f7ff',
              borderRadius: 4,
              fontSize: 13,
            }}
          >
            <strong>{totalItems}</strong> farklı ürün, toplam <strong>{totalQuantity}</strong>{' '}
            adet
          </div>
        )}
      </Card>

      <Table
        className="compact-table"
        columns={columns}
        dataSource={filteredData}
        rowKey="product_id"
        loading={loading}
        pagination={{ pageSize: 50, showSizeChanger: true, pageSizeOptions: ['20', '50', '100'] }}
        scroll={{ y: 'calc(100vh - 400px)' }}
      />
    </div>
  )
}

export default OrderEntry
