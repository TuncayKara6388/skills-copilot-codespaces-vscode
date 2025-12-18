import { useState, useEffect } from 'react'
import { Table, Button, Tag, Modal, message, Card, Tabs } from 'antd'
import { CheckOutlined, EyeOutlined } from '@ant-design/icons'
import { db } from '../services/db'
import type { Order, OrderItem } from '../types'
import dayjs from 'dayjs'

function OrderPool() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    setLoading(true)
    try {
      const data = await db.getOrders()
      setOrders(data)
    } catch (error) {
      message.error('Siparişler yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetails = async (orderId: number) => {
    try {
      const order = await db.getOrderWithItems(orderId)
      if (order) {
        setSelectedOrder(order)
        setDetailModalVisible(true)
      }
    } catch (error) {
      message.error('Sipariş detayları yüklenirken hata oluştu')
    }
  }

  const handleApprove = async (orderId: number) => {
    try {
      await db.updateOrderStatus(orderId, 'onaylandi', 1)
      message.success('Sipariş onaylandı')
      loadOrders()
    } catch (error) {
      message.error('Sipariş onaylanırken hata oluştu')
    }
  }

  const getStatusTag = (status: Order['status']) => {
    const statusMap: Record<Order['status'], { color: string; text: string }> = {
      beklemede: { color: 'orange', text: 'Beklemede' },
      onaylandi: { color: 'green', text: 'Onaylandı' },
      uretimde: { color: 'blue', text: 'Üretimde' },
      tamamlandi: { color: 'default', text: 'Tamamlandı' },
    }
    return <Tag color={statusMap[status].color}>{statusMap[status].text}</Tag>
  }

  const columns = [
    {
      title: 'Sipariş No',
      dataIndex: 'order_number',
      key: 'order_number',
      width: 180,
    },
    {
      title: 'Mağaza',
      dataIndex: 'store_name',
      key: 'store_name',
      width: 200,
    },
    {
      title: 'Sipariş Veren',
      dataIndex: 'user_name',
      key: 'user_name',
      width: 150,
    },
    {
      title: 'Tarih',
      dataIndex: 'order_date',
      key: 'order_date',
      width: 150,
      render: (date: string) => dayjs(date).format('DD.MM.YYYY HH:mm'),
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: Order['status']) => getStatusTag(status),
    },
    {
      title: 'İşlem',
      key: 'action',
      width: 200,
      render: (_: any, record: Order) => (
        <div style={{ display: 'flex', gap: 8 }}>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetails(record.id)}
          >
            Detay
          </Button>
          {record.status === 'beklemede' && (
            <Button
              size="small"
              type="primary"
              icon={<CheckOutlined />}
              onClick={() => handleApprove(record.id)}
            >
              Onayla
            </Button>
          )}
        </div>
      ),
    },
  ]

  const itemColumns = [
    {
      title: 'Ürün Adı',
      dataIndex: 'product_name',
      key: 'product_name',
    },
    {
      title: 'Barkod',
      dataIndex: 'product_barcode',
      key: 'product_barcode',
      width: 150,
    },
    {
      title: 'Gramaj',
      dataIndex: 'package_size',
      key: 'package_size',
      width: 100,
      render: (val: number) => `${val} GR`,
    },
    {
      title: 'Sipariş',
      dataIndex: 'quantity',
      key: 'quantity',
      width: 100,
      align: 'right' as const,
    },
    {
      title: 'Son Hafta',
      dataIndex: 'last_week_sales',
      key: 'last_week_sales',
      width: 100,
      align: 'right' as const,
    },
    {
      title: 'Stok',
      dataIndex: 'current_stock',
      key: 'current_stock',
      width: 100,
      align: 'right' as const,
    },
  ]

  const pendingOrders = orders.filter((o) => o.status === 'beklemede')
  const approvedOrders = orders.filter((o) => o.status === 'onaylandi')
  const otherOrders = orders.filter(
    (o) => o.status !== 'beklemede' && o.status !== 'onaylandi'
  )

  return (
    <div>
      <h1 style={{ marginBottom: 16 }}>Sipariş Havuzu & Kontrol</h1>

      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, color: '#666' }}>Bekleyen</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: '#faad14' }}>
              {pendingOrders.length}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#666' }}>Onaylanan</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>
              {approvedOrders.length}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: '#666' }}>Toplam</div>
            <div style={{ fontSize: 20, fontWeight: 600 }}>{orders.length}</div>
          </div>
        </div>
      </Card>

      <Tabs
        items={[
          {
            key: 'pending',
            label: `Bekleyen (${pendingOrders.length})`,
            children: (
              <Table
                className="compact-table"
                columns={columns}
                dataSource={pendingOrders}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 20 }}
              />
            ),
          },
          {
            key: 'approved',
            label: `Onaylanan (${approvedOrders.length})`,
            children: (
              <Table
                className="compact-table"
                columns={columns}
                dataSource={approvedOrders}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 20 }}
              />
            ),
          },
          {
            key: 'all',
            label: `Tümü (${orders.length})`,
            children: (
              <Table
                className="compact-table"
                columns={columns}
                dataSource={orders}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 20 }}
              />
            ),
          },
        ]}
      />

      <Modal
        title="Sipariş Detayı"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={900}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Kapat
          </Button>,
        ]}
      >
        {selectedOrder && (
          <div>
            <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <strong>Sipariş No:</strong> {selectedOrder.order_number}
                </div>
                <div>
                  <strong>Durum:</strong> {getStatusTag(selectedOrder.status)}
                </div>
                <div>
                  <strong>Mağaza:</strong> {selectedOrder.store_name}
                </div>
                <div>
                  <strong>Sipariş Veren:</strong> {selectedOrder.user_name}
                </div>
                <div>
                  <strong>Tarih:</strong>{' '}
                  {dayjs(selectedOrder.order_date).format('DD.MM.YYYY HH:mm')}
                </div>
                {selectedOrder.approved_at && (
                  <div>
                    <strong>Onay Tarihi:</strong>{' '}
                    {dayjs(selectedOrder.approved_at).format('DD.MM.YYYY HH:mm')}
                  </div>
                )}
              </div>
            </div>

            <Table
              className="compact-table"
              columns={itemColumns}
              dataSource={selectedOrder.items || []}
              rowKey="id"
              pagination={false}
              summary={(data) => {
                const total = data.reduce((sum, item) => sum + item.quantity, 0)
                return (
                  <Table.Summary fixed>
                    <Table.Summary.Row>
                      <Table.Summary.Cell index={0} colSpan={3}>
                        <strong>Toplam</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={1} align="right">
                        <strong>{total}</strong>
                      </Table.Summary.Cell>
                      <Table.Summary.Cell index={2} colSpan={2} />
                    </Table.Summary.Row>
                  </Table.Summary>
                )
              }}
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default OrderPool
