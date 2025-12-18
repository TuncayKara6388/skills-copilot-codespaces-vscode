import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Select, Switch, message } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { db } from '../services/db'
import type { User, Store } from '../types'

function UserManagement() {
  const [users, setUsers] = useState<User[]>([])
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [form] = Form.useForm()

  useEffect(() => {
    loadUsers()
    loadStores()
  }, [])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const data = await db.getUsers()
      setUsers(data)
    } catch (error) {
      message.error('Kullanıcılar yüklenirken hata oluştu')
    } finally {
      setLoading(false)
    }
  }

  const loadStores = async () => {
    try {
      const data = await db.getStores()
      setStores(data)
    } catch (error) {
      console.error(error)
    }
  }

  const handleAdd = () => {
    setEditingUser(null)
    form.resetFields()
    form.setFieldsValue({ is_active: 1, role: 'magaza' })
    setModalVisible(true)
  }

  const handleEdit = (record: User) => {
    setEditingUser(record)
    form.setFieldsValue({ ...record, password: undefined })
    setModalVisible(true)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()

      if (editingUser) {
        const updateData: Partial<User> = {
          full_name: values.full_name,
          role: values.role,
          store_id: values.store_id,
          is_active: values.is_active,
        }
        await db.updateUser(editingUser.id, updateData)
        message.success('Kullanıcı güncellendi')
      } else {
        await db.createUser(values)
        message.success('Kullanıcı eklendi')
      }

      setModalVisible(false)
      loadUsers()
    } catch (error) {
      message.error('İşlem başarısız')
    }
  }

  const columns = [
    {
      title: 'Kullanıcı Adı',
      dataIndex: 'username',
      key: 'username',
      width: 150,
    },
    {
      title: 'Ad Soyad',
      dataIndex: 'full_name',
      key: 'full_name',
    },
    {
      title: 'Rol',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (role: string) => {
        const roleMap: Record<string, string> = {
          admin: 'Admin',
          merkez: 'Merkez',
          magaza: 'Mağaza',
        }
        return roleMap[role] || role
      },
    },
    {
      title: 'Mağaza',
      dataIndex: 'store_name',
      key: 'store_name',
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
      render: (_: any, record: User) => (
        <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>
          Düzenle
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <h1>Kullanıcı Yönetimi</h1>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          Yeni Kullanıcı
        </Button>
      </div>

      <Table
        className="compact-table"
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editingUser ? 'Kullanıcı Düzenle' : 'Yeni Kullanıcı'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        okText="Kaydet"
        cancelText="İptal"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="Kullanıcı Adı"
            rules={[{ required: true, message: 'Lütfen kullanıcı adı girin' }]}
          >
            <Input disabled={!!editingUser} />
          </Form.Item>
          <Form.Item
            name="full_name"
            label="Ad Soyad"
            rules={[{ required: true, message: 'Lütfen ad soyad girin' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label="Şifre"
            rules={[{ required: !editingUser, message: 'Lütfen şifre girin' }]}
          >
            <Input.Password placeholder={editingUser ? 'Değiştirmek için girin' : ''} />
          </Form.Item>
          <Form.Item
            name="role"
            label="Rol"
            rules={[{ required: true, message: 'Lütfen rol seçin' }]}
          >
            <Select>
              <Select.Option value="admin">Admin</Select.Option>
              <Select.Option value="merkez">Merkez</Select.Option>
              <Select.Option value="magaza">Mağaza</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="store_id" label="Mağaza">
            <Select allowClear placeholder="Seçiniz">
              {stores.map((store) => (
                <Select.Option key={store.id} value={store.id}>
                  {store.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="is_active" label="Aktif" valuePropName="checked">
            <Switch checkedChildren="Aktif" unCheckedChildren="Pasif" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default UserManagement
