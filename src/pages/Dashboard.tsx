import { Card, Row, Col, Statistic } from 'antd'
import {
  ShoppingCartOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  SyncOutlined,
} from '@ant-design/icons'

function Dashboard() {
  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Ana Sayfa</h1>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Bekleyen Siparişler"
              value={0}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Onaylanan Siparişler"
              value={0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Üretimdeki Siparişler"
              value={0}
              prefix={<SyncOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Aktif Ürünler"
              value={0}
              prefix={<InboxOutlined />}
            />
          </Card>
        </Col>
      </Row>
      <Card style={{ marginTop: 24 }}>
        <h3>Hoş Geldiniz</h3>
        <p>
          Üretim & Sipariş Yönetim Sistemine hoş geldiniz. Sol menüden modüllere
          erişebilirsiniz.
        </p>
      </Card>
    </div>
  )
}

export default Dashboard
