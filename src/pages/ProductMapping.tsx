import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Select, InputNumber, message, Space, Tabs } from 'antd'
import { EditOutlined, PlusOutlined } from '@ant-design/icons'
import { db } from '../services/db'
import type { Product, RawMaterial } from '../types'

function ProductMapping() {
  const [products, setProducts] = useState<Product[]>([])
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [materialModalVisible, setMaterialModalVisible] = useState(false)
  const [form] = Form.useForm()
  const [materialForm] = Form.useForm()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [productsData, materialsData] = await Promise.all([
        db.getProducts(),
        db.getRawMaterials(),
      ])
      setProducts(productsData)
      setRawMaterials(materialsData)
    } catch (error) {
      message.error('Veriler yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (record: Product) => {
    setEditingProduct(record)
    form.setFieldsValue({
      raw_material_id: record.raw_material_id,
      production_line: record.production_line,
      coefficient: record.coefficient,
    })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()

      if (editingProduct) {
        await db.updateProduct(editingProduct.id, values)
        message.success('Ürün güncellendi')
        setModalVisible(false)
        loadData()
      }
    } catch (error) {
      message.error('İşlem başarısız')
    }
  }

  const handleAddMaterial = () => {
    materialForm.resetFields()
    setMaterialModalVisible(true)
  }

  const handleMaterialSubmit = async () => {
    try {
      const values = await materialForm.validateFields()
      await db.createRawMaterial({
        ...values,
        current_stock: values.current_stock || 0,
        unit: 'KG',
      })
      message.success('Hammadde eklendi')
      setMaterialModalVisible(false)
      loadData()
    } catch (error) {
      message.error('İşlem başarısız')
    }
  }

  const productColumns = [
    {
      title: 'ERP Kodu',
      dataIndex: 'erp_code',
      key: 'erp_code',
      width: 120,
    },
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
    },
    {
      title: 'Gramaj',
      dataIndex: 'package_size',
      key: 'package_size',
      width: 100,
      render: (val: number) => `${val} GR`,
    },
    {
      title: 'Hammadde',
      dataIndex: 'raw_material_name',
      key: 'raw_material_name',
      render: (text: string) => text || <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: 'Üretim Bandı',
      dataIndex: 'production_line',
      key: 'production_line',
      width: 150,
      render: (text: string) => text || <span style={{ color: '#999' }}>-</span>,
    },
    {
      title: 'Katsayı',
      dataIndex: 'coefficient',
      key: 'coefficient',
      width: 100,
    },
    {
      title: 'İşlem',
      key: 'action',
      width: 100,
      render: (_: any, record: Product) => (
        <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
          Eşleştir
        </Button>
      ),
    },
  ]

  const materialColumns = [
    {
      title: 'ERP Kodu',
      dataIndex: 'erp_code',
      key: 'erp_code',
    },
    {
      title: 'Hammadde Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Birim',
      dataIndex: 'unit',
      key: 'unit',
      width: 100,
    },
    {
      title: 'Stok',
      dataIndex: 'current_stock',
      key: 'current_stock',
      width: 120,
      render: (val: number) => `${val} KG`,
    },
  ]

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Ürün & Hammadde Eşleştirme</h1>

      <Tabs
        items={[
          {
            key: '1',
            label: 'Ürün Eşleştirme',
            children: (
              <>
                <div style={{ marginBottom: 16, fontSize: 13, color: '#666' }}>
                  Ürünleri hammadde kartlarına bağlayın ve üretim bandı tanımı yapın.
                </div>
                <Table
                  className="compact-table"
                  columns={productColumns}
                  dataSource={products}
                  rowKey="id"
                  loading={loading}
                  pagination={{ pageSize: 20 }}
                />
              </>
            ),
          },
          {
            key: '2',
            label: 'Hammaddeler',
            children: (
              <>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: 13, color: '#666' }}>
                    KG bazlı hammadde stok kartları
                  </div>
                  <Button
                    type="primary"
                    size="small"
                    icon={<PlusOutlined />}
                    onClick={handleAddMaterial}
                  >
                    Yeni Hammadde
                  </Button>
                </div>
                <Table
                  className="compact-table"
                  columns={materialColumns}
                  dataSource={rawMaterials}
                  rowKey="id"
                  loading={loading}
                  pagination={{ pageSize: 20 }}
                />
              </>
            ),
          },
        ]}
      />

      <Modal
        title="Ürün Eşleştirme"
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="Kaydet"
        cancelText="İptal"
      >
        {editingProduct && (
          <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
            <div>
              <strong>{editingProduct.name}</strong>
            </div>
            <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
              {editingProduct.package_size} GR | {editingProduct.erp_code}
            </div>
          </div>
        )}
        <Form form={form} layout="vertical">
          <Form.Item
            name="raw_material_id"
            label="Hammadde"
            rules={[{ required: true, message: 'Lütfen hammadde seçin' }]}
          >
            <Select
              showSearch
              placeholder="Hammadde seçin"
              optionFilterProp="children"
            >
              {rawMaterials.map((material) => (
                <Select.Option key={material.id} value={material.id}>
                  {material.name} ({material.erp_code})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="production_line"
            label="Üretim Bandı"
            rules={[{ required: true, message: 'Lütfen üretim bandı seçin' }]}
          >
            <Select placeholder="Üretim bandı seçin">
              <Select.Option value="Yaka1">Yaka1</Select.Option>
              <Select.Option value="Yaka2">Yaka2</Select.Option>
              <Select.Option value="El işçiliği">El işçiliği</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="coefficient"
            label="Katsayı"
            rules={[{ required: true, message: 'Lütfen katsayı girin' }]}
            extra="Gramajdan KG'a dönüşüm katsayısı (örn: 250gr = 0.25)"
          >
            <InputNumber min={0} step={0.001} precision={3} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Yeni Hammadde"
        open={materialModalVisible}
        onOk={handleMaterialSubmit}
        onCancel={() => setMaterialModalVisible(false)}
        okText="Kaydet"
        cancelText="İptal"
      >
        <Form form={materialForm} layout="vertical">
          <Form.Item
            name="erp_code"
            label="ERP Kodu"
            rules={[{ required: true, message: 'Lütfen ERP kodu girin' }]}
          >
            <input className="ant-input" />
          </Form.Item>
          <Form.Item
            name="name"
            label="Hammadde Adı"
            rules={[{ required: true, message: 'Lütfen hammadde adı girin' }]}
          >
            <input className="ant-input" />
          </Form.Item>
          <Form.Item name="current_stock" label="Mevcut Stok (KG)">
            <InputNumber min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ProductMapping
