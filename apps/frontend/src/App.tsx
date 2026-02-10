import { Route, Routes } from 'react-router-dom'
import { RequireAuth } from './auth/RequireAuth'
import { AdminDashboard } from './pages/AdminDashboard'
import { AdminLogin } from './pages/AdminLogin'
import { ClientLogin } from './pages/ClientLogin'
import { ClientSearch } from './pages/ClientSearch'
import { Home } from './pages/Home'
import { TenantDashboard } from './pages/TenantDashboard'
import { TenantLogin } from './pages/TenantLogin'
import { Unauthorized } from './pages/Unauthorized'
import './index.css'; // This imports global styles
import './App.css'; 
function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login/client" element={<ClientLogin />} />
      <Route path="/login/tenant" element={<TenantLogin />} />
      <Route path="/login/admin" element={<AdminLogin />} />

      <Route
        path="/client/search"
        element={
          <RequireAuth roles={['client']}>
            <ClientSearch />
          </RequireAuth>
        }
      />
      <Route
        path="/tenant/dashboard"
        element={
          <RequireAuth roles={['tenant']}>
            <TenantDashboard />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/dashboard"
        element={
          <RequireAuth roles={['admin']}>
            <AdminDashboard />
          </RequireAuth>
        }
      />
      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  )
}

export default App
