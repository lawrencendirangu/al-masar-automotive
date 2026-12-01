import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AdminLayout from './admin/AdminLayout.jsx'
import DemoLoginPage from './admin/pages/DemoLoginPage.jsx'
import DashboardPage from './admin/pages/DashboardPage.jsx'
import { DealerFormPage, DealerListPage } from './admin/pages/DealerPages.jsx'
import InventoryListPage from './admin/pages/InventoryListPage.jsx'
import RecordsPage from './admin/pages/RecordsPage.jsx'
import VehicleDetailsPage from './admin/pages/VehicleDetailsPage.jsx'
import VehicleFormPage from './admin/pages/VehicleFormPage.jsx'
import { InventoryProvider } from './data/InventoryContext.jsx'
import DemoAuthProvider from './data/DemoAuthProvider.jsx'
import { useAuth } from './data/useAuth.js'
import HomePage from './pages/HomePage.jsx'
import PublicInventoryPage from './pages/PublicInventoryPage.jsx'
import PublicVehiclePage from './pages/PublicVehiclePage.jsx'

function AdminRoute() {
  const { loading, session } = useAuth()
  if (loading) {
    return (
      <main aria-live="polite" className="admin-login">
        <p>Checking sign-in…</p>
      </main>
    )
  }
  if (!session) return <Navigate replace to="/admin/login" />

  return <AdminLayout />
}

function App() {
  return (
    <DemoAuthProvider>
      <InventoryProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/vehicles/:type" element={<PublicInventoryPage />} />
            <Route
              path="/vehicles/:type/:id"
              element={<PublicVehiclePage />}
            />
            <Route path="/admin/login" element={<DemoLoginPage />} />
            <Route path="/admin" element={<AdminRoute />}>
              <Route index element={<DashboardPage />} />
              <Route path="sales" element={<InventoryListPage type="sales" />} />
              <Route
                path="sales/new"
                element={<VehicleFormPage key="new-sales" type="sales" />}
              />
              <Route
                path="sales/:id"
                element={<VehicleDetailsPage type="sales" />}
              />
              <Route
                path="sales/:id/edit"
                element={<VehicleFormPage key="edit-sales" type="sales" />}
              />
              <Route path="rentals" element={<InventoryListPage type="rentals" />} />
              <Route
                path="rentals/new"
                element={<VehicleFormPage key="new-rental" type="rentals" />}
              />
              <Route
                path="rentals/:id"
                element={<VehicleDetailsPage type="rentals" />}
              />
              <Route
                path="rentals/:id/edit"
                element={<VehicleFormPage key="edit-rental" type="rentals" />}
              />
              <Route path="dealers" element={<DealerListPage />} />
              <Route path="dealers/new" element={<DealerFormPage />} />
              <Route path="dealers/:id/edit" element={<DealerFormPage />} />
              <Route
                path="bookings"
                element={<RecordsPage type="bookings" />}
              />
              <Route
                path="enquiries"
                element={<RecordsPage type="enquiries" />}
              />
            </Route>
            <Route
              path="*"
              element={
                <main className="admin-error-page">
                  <h1>Page not found</h1>
                  <a className="admin-button" href="/">
                    Return to Al Masar
                  </a>
                </main>
              }
            />
          </Routes>
        </BrowserRouter>
      </InventoryProvider>
    </DemoAuthProvider>
  )
}

export default App
