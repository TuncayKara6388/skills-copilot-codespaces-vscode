import { useState } from 'react'
import { Layout, Menu, theme } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  ShopOutlined,
  FileTextOutlined,
  InboxOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'

const { Header, Sider, Content } = Layout

interface AppLayoutProps {
  children: React.ReactNode
}

function AppLayout({ children }: AppLayoutProps) {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const {
    token: { colorBgContainer },
  } = theme.useToken()

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Ana Sayfa',
    },
    {
      key: 'settings',
      icon: <AppstoreOutlined />,
      label: 'Ayarlar',
      children: [
        {
          key: '/product-mapping',
          icon: <InboxOutlined />,
          label: 'Ürün Eşleştirme',
        },
        {
          key: '/stores',
          icon: <ShopOutlined />,
          label: 'Mağazalar',
        },
        {
          key: '/users',
          icon: <UserOutlined />,
          label: 'Kullanıcılar',
        },
      ],
    },
    {
      key: 'operations',
      icon: <ShoppingOutlined />,
      label: 'İşlemler',
      children: [
        {
          key: '/order-entry',
          icon: <FileTextOutlined />,
          label: 'Sipariş Girişi',
        },
        {
          key: '/order-pool',
          icon: <InboxOutlined />,
          label: 'Sipariş Havuzu',
        },
        {
          key: '/production',
          icon: <AppstoreOutlined />,
          label: 'Üretim İcmali',
        },
      ],
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={240}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? 14 : 16,
            fontWeight: 600,
            padding: '0 16px',
          }}
        >
          {collapsed ? 'ÜSY' : 'Üretim Sipariş Yönetimi'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['settings', 'operations']}
          items={menuItems}
          onClick={({ key }) => {
            if (!key.includes('settings') && !key.includes('operations')) {
              navigate(key)
            }
          }}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }}>
          <div style={{ padding: '0 24px', fontSize: 18, fontWeight: 500 }}>
            Üretim & Sipariş Yönetim Sistemi
          </div>
        </Header>
        <Content style={{ margin: '16px' }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: 8,
            }}
          >
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default AppLayout
