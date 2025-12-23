import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from '../components/Layout.jsx'
import ProtectedRoute from '../components/ProtectedRoute.jsx'
import CadastrosPage from '../pages/Cadastros/CadastrosPage.jsx'
import DiagnosticosPage from '../pages/Diagnosticos/DiagnosticosPage.jsx'
import DashboardPage from '../pages/Dashboard/DashboardPage.jsx'
import LoginPage from '../pages/Login/LoginPage.jsx'

function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/cadastros" element={<CadastrosPage />} />
          <Route path="/diagnosticos" element={<DiagnosticosPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default AppRouter
