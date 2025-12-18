import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from 'antd'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import ProductMapping from './pages/ProductMapping'
import UserManagement from './pages/UserManagement'
import StoreManagement from './pages/StoreManagement'
import OrderEntry from './pages/OrderEntry'
import OrderPool from './pages/OrderPool'
import ProductionSummary from './pages/ProductionSummary'

function App() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/product-mapping" element={<ProductMapping />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/stores" element={<StoreManagement />} />
          <Route path="/order-entry" element={<OrderEntry />} />
          <Route path="/order-pool" element={<OrderPool />} />
          <Route path="/production" element={<ProductionSummary />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </Layout>
  )
}

export default App
