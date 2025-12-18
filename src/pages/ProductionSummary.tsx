import { useState, useEffect } from 'react'
import {
  Table,
  Button,
  Modal,
  DatePicker,
  message,
  Card,
  Checkbox,
  Space,
  Tag,
  Divider,
} from 'antd'
import {
  PlusOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  CalculatorOutlined,
} from '@ant-design/icons'
import { db } from '../services/db'
import { productionService } from '../services/production'
import { exportService } from '../services/export'
import type { Order, ProductionCalculation, ProductionSummary } from '../types'
import dayjs from 'dayjs'

function ProductionSummaryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [summaries, setSummaries] = useState<ProductionSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [selectedOrders, setSelectedOrders] = useState<number[]>([])
  const [productionDate, setProductionDate] = useState(dayjs())
  const [calculations, setCalculations] = useState<ProductionCalculation[]>([])
  const [previewVisible, setPreviewVisible] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [ordersData, summariesData] = await Promise.all([
        db.getOrders(),
        db.getProductionSummaries(),
      ])
      setOrders(ordersData.filter((o) => o.status === 'onaylandi'))
      setSummaries(summariesData)
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateSummary = () => {
    setSelectedOrders([])
    setProductionDate(dayjs())
    setCalculations([])
    setModalVisible(true)
  }

  const handleCalculate = async () => {
    if (selectedOrders.length === 0) {
      message.warning('Lütfen en az bir sipariş seçin')
      return
    }

    try {
      const calcs = await productionService.calculateProduction(selectedOrders)
      setCalculations(calcs)
      setPreviewVisible(true)
    } catch (error) {
      message.error('Hesaplama yapılırken hata oluştu')
      console.error(error)
    }
  }

  const handleSaveSummary = async () => {
    if (selectedOrders.length === 0 || calculations.length === 0) {
      message.warning('Lütfen önce hesaplama yapın')
      return
    }

    try {
      await productionService.createProductionSummary(
        productionDate.format('YYYY-MM-DD'),
        1,
        selectedOrders
      )

      message.success('Üretim icmali oluşturuldu')
      setModalVisible(false)
      setPreviewVisible(false)
      loadData()
    } catch (error) {
      message.error('Üretim icmali oluşturulurken hata oluştu')
      console.error(error)
    }
  }

  const handleExportPDF = async () => {
    if (calculations.length === 0) return

    try {
      await exportService.exportToPDF(
        calculations,
        productionDate.format('DD.MM.YYYY'),
        `PROD-${Date.now()}`
      )
      message.success('PDF indirildi')
    } catch (error) {
      message.error('PDF oluşturulurken hata oluştu')
      console.error(error)
    }
  }

  const handleExportExcel = async () => {
    if (calculations.length === 0) return

    try {
      await exportService.exportToExcel(
        calculations,
        productionDate.format('DD.MM.YYYY'),
        `PROD-${Date.now()}`
      )
      message.success('Excel indirildi')
    } catch (error) {
      message.error('Excel oluşturulurken hata oluştu')
      console.error(error)
    }
  }

  const orderColumns = [
    {
      title: 'Seç',
      key: 'select',
      width: 50,
      render: (_: any, record: Order) => (
        <Checkbox
          checked={selectedOrders.includes(record.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedOrders([...selectedOrders, record.id])
            } else {
              setSelectedOrders(selectedOrders.filter((id) => id !== record.id))
            }
          }}
        />
      ),
    },
    {
      title: 'Sipariş No',
      dataIndex: 'order_number',
      key: 'order_number',
    },
    {
      title: 'Mağaza',
      dataIndex: 'store_name',
      key: 'store_name',
    },
    {
      title: 'Tarih',
      dataIndex: 'order_date',
      key: 'order_date',
      render: (date: string) => dayjs(date).format('DD.MM.YYYY'),
    },
  ]

  const calculationColumns = [
    {
      title: 'Üretim Bandı',
      dataIndex: 'production_line',
      key: 'production_line',
      width: 150,
    },
    {
      title: 'Hammadde',
      dataIndex: 'raw_material_name',
      key: 'raw_material_name',
    },
    {
      title: 'Toplam KG',
      dataIndex: 'total_kg',
      key: 'total_kg',
      width: 120,
      align: 'right' as const,
      render: (val: number) => val.toFixed(2),
    },
  ]

  const summaryColumns = [
    {
      title: 'İcmal No',
      dataIndex: 'summary_number',
      key: 'summary_number',
    },
    {
      title: 'Üretim Tarihi',
      dataIndex: 'production_date',
      key: 'production_date',
      render: (date: string) => dayjs(date).format('DD.MM.YYYY'),
    },
    {
      title: 'Oluşturan',
      dataIndex: 'creator_name',
      key: 'creator_name',
    },
    {
      title: 'Durum',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const colors: Record<string, string> = {
          'planlandı': 'orange',
          'üretimde': 'blue',
          'tamamlandı': 'green',
        }
        return <Tag color={colors[status]}>{status.toUpperCase()}</Tag>
      },
    },
    {
      title: 'Oluşturma Tarihi',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (date: string) => dayjs(date).format('DD.MM.YYYY HH:mm'),
    },
  ]

  const totalKg = calculations.reduce((sum, calc) => sum + calc.total_kg, 0)

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h1>Üretim İcmali</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateSummary}>
          Yeni İcmal Oluştur
        </Button>
      </div>

      <Table
        className="compact-table"
        columns={summaryColumns}
        dataSource={summaries}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title="Yeni Üretim İcmali"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        width={900}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>
            İptal
          </Button>,
          <Button
            key="calculate"
            icon={<CalculatorOutlined />}
            onClick={handleCalculate}
            disabled={selectedOrders.length === 0}
          >
            Hesapla
          </Button>,
        ]}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8 }}>Üretim Tarihi:</div>
          <DatePicker
            value={productionDate}
            onChange={(date) => date && setProductionDate(date)}
            format="DD.MM.YYYY"
            style={{ width: 200 }}
          />
        </div>

        <div style={{ marginBottom: 8, fontWeight: 500 }}>
          Onaylanan Siparişler ({selectedOrders.length} seçili)
        </div>

        <Table
          className="compact-table"
          columns={orderColumns}
          dataSource={orders}
          rowKey="id"
          pagination={{ pageSize: 10 }}
          scroll={{ y: 300 }}
        />
      </Modal>

      <Modal
        title="Üretim Hesaplaması"
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={1000}
        footer={[
          <Button key="cancel" onClick={() => setPreviewVisible(false)}>
            Kapat
          </Button>,
          <Button key="pdf" icon={<FilePdfOutlined />} onClick={handleExportPDF}>
            PDF İndir
          </Button>,
          <Button key="excel" icon={<FileExcelOutlined />} onClick={handleExportExcel}>
            Excel İndir
          </Button>,
          <Button key="save" type="primary" onClick={handleSaveSummary}>
            Kaydet & Üretime Aktar
          </Button>,
        ]}
      >
        <Card size="small" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <strong>Üretim Tarihi:</strong> {productionDate.format('DD.MM.YYYY')}
            </div>
            <div>
              <strong>Toplam KG:</strong> {totalKg.toFixed(2)} KG
            </div>
            <div>
              <strong>Sipariş Sayısı:</strong> {selectedOrders.length}
            </div>
          </div>
        </Card>

        <Table
          className="compact-table"
          columns={calculationColumns}
          dataSource={calculations}
          rowKey={(record) => `${record.raw_material_id}-${record.production_line}`}
          pagination={false}
          expandable={{
            expandedRowRender: (record) => (
              <div style={{ padding: '8px 16px', background: '#fafafa' }}>
                <div style={{ fontWeight: 500, marginBottom: 8 }}>Ürün Detayları:</div>
                {record.products.map((product, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '4px 0',
                      borderBottom: '1px solid #f0f0f0',
                    }}
                  >
                    <span>{product.product_name}</span>
                    <span>
                      {product.quantity} adet × {product.kg.toFixed(3)} KG ={' '}
                      {(product.quantity * product.kg).toFixed(2)} KG
                    </span>
                  </div>
                ))}
              </div>
            ),
          }}
          summary={() => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={2}>
                  <strong>TOPLAM</strong>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={1} align="right">
                  <strong>{totalKg.toFixed(2)} KG</strong>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </Table.Summary>
          )}
        />
      </Modal>
    </div>
  )
}

export default ProductionSummaryPage
