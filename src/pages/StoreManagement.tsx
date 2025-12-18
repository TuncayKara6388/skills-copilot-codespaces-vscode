import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Switch, message, Space } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { db } from '../services/db'
import type { Store } from '../types'

function StoreManagement() {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingStore, setEditingStore] = useState<Store | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadStores()
  }, [])

  const loadStores = async () => {
    setLoading(true)
    try {
      const data = await db.getStores()
      setStores(data)
    } catch (error) {
      message.error('Mağazalar yüklenirken hata oluştu')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingStore(null)
    form.resetFields()
    form.setFieldsValue({ is_active: 1 })
    setModalVisible(true)
  }

  const handleEdit = (record: Store) => {
    setEditingStore(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()

      if (editingStore) {
        await db.updateStore(editingStore.id, values)
        message.success('Mağaza güncellendi')
      } else {
        await db.createStore(values)
        message.success('Mağaza eklendi')
      }

      setModalVisible(false)
      loadStores()
    } catch (error) {
      message.error('İşlem başarısız')
      console.error(error)
    }
  }

  const columns = [
    {
      title: 'Kod',
      dataIndex: 'code',
      key: 'code',
      width: 120,
    },
    {
      title: 'Mağaza Adı',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Lokasyon',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Durum',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      render: (val: number) => (val === 1 ? 'Aktif' : 'Pasif'),
    },
    {
      title: 'İşlem',
      key: 'action',
      width: 100,
      render: (_: any, record: Store) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => handleEdit(record)}
        >
          Düzenle
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h1>Mağaza Yönetimi</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Yeni Mağaza
        </Button>
      </div>

      <Table
        className="compact-table"
        columns={columns}
        dataSource={stores}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editingStore ? 'Mağaza Düzenle' : 'Yeni Mağaza'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="Kaydet"
        cancelText="İptal"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="code"
            label="Mağaza Kodu"
            rules={[{ required: true, message: 'Lütfen mağaza kodu girin' }]}
          >
            <Input disabled={!!editingStore} />
          </Form.Item>
          <Form.Item
            name="name"
            label="Mağaza Adı"
            rules={[{ required: true, message: 'Lütfen mağaza adı girin' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="location" label="Lokasyon">
            <Input />
          </Form.Item>
          <Form.Item name="is_active" label="Aktif" valuePropName="checked">
            <Switch checkedChildren="Aktif" unCheckedChildren="Pasif" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default StoreManagement
