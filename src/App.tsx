import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { ToastContainer } from "@/components/common/ToastContainer";
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { ManagerLayout } from "@/layouts/ManagerLayout";
import { RiderLayout } from "@/layouts/RiderLayout";
import { CustomerLoginPage } from "@/pages/auth/CustomerLoginPage";
import { CustomerSignupPage } from "@/pages/auth/CustomerSignupPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { ManagerLoginPage } from "@/pages/auth/ManagerLoginPage";
import { NotFoundPage } from "@/pages/auth/NotFoundPage";
import { RiderLoginPage } from "@/pages/auth/RiderLoginPage";
import { RiderSignupPage } from "@/pages/auth/RiderSignupPage";
import { BookRidePage } from "@/pages/customer/BookRidePage";
import { CustomerDashboardPage } from "@/pages/customer/CustomerDashboardPage";
import { CustomerNotificationsPage } from "@/pages/customer/CustomerNotificationsPage";
import { CustomerPaymentsPage } from "@/pages/customer/CustomerPaymentsPage";
import { CustomerProfilePage } from "@/pages/customer/CustomerProfilePage";
import { CustomerSupportPage } from "@/pages/customer/CustomerSupportPage";
import { LandingPage } from "@/pages/customer/LandingPage";
import { MyRidesPage } from "@/pages/customer/MyRidesPage";
import { RideDetailPage } from "@/pages/customer/RideDetailPage";
import { ManagerBookingsPage } from "@/pages/manager/ManagerBookingsPage";
import { ManagerCouponsPage } from "@/pages/manager/ManagerCouponsPage";
import { ManagerCustomersPage } from "@/pages/manager/ManagerCustomersPage";
import { ManagerDashboardPage } from "@/pages/manager/ManagerDashboardPage";
import { ManagerDriverDetailPage } from "@/pages/manager/ManagerDriverDetailPage";
import { ManagerDriversPage } from "@/pages/manager/ManagerDriversPage";
import { ManagerPaymentsPage } from "@/pages/manager/ManagerPaymentsPage";
import { ManagerReportsPage } from "@/pages/manager/ManagerReportsPage";
import { ManagerReviewsPage } from "@/pages/manager/ManagerReviewsPage";
import { ManagerSettingsPage } from "@/pages/manager/ManagerSettingsPage";
import { ManagerSupportPage } from "@/pages/manager/ManagerSupportPage";
import { ManagerVehiclesPage } from "@/pages/manager/ManagerVehiclesPage";
import { RiderActiveRidePage } from "@/pages/rider/RiderActiveRidePage";
import { RiderDashboardPage } from "@/pages/rider/RiderDashboardPage";
import { RiderDocumentsPage } from "@/pages/rider/RiderDocumentsPage";
import { RiderEarningsPage } from "@/pages/rider/RiderEarningsPage";
import { RiderHistoryPage } from "@/pages/rider/RiderHistoryPage";
import { RiderNotificationsPage } from "@/pages/rider/RiderNotificationsPage";
import { RiderProfilePage } from "@/pages/rider/RiderProfilePage";
import { RiderRequestsPage } from "@/pages/rider/RiderRequestsPage";
import { RiderVehiclesPage } from "@/pages/rider/RiderVehiclesPage";
import { ProtectedRoute } from "@/routes/ProtectedRoute";
import { PublicRoute } from "@/routes/PublicRoute";
import { RoleBasedRoute } from "@/routes/RoleBasedRoute";

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Public Auth Routes */}
          <Route element={<PublicRoute />}>
            <Route path="/customer/login" element={<CustomerLoginPage />} />
            <Route path="/customer/signup" element={<CustomerSignupPage />} />
            <Route path="/customer/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/rider/login" element={<RiderLoginPage />} />
            <Route path="/rider/signup" element={<RiderSignupPage />} />
            <Route path="/rider/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/manager/login" element={<ManagerLoginPage />} />
          </Route>

          {/* Customer Protected Routes */}
          <Route element={<ProtectedRoute loginPath="/customer/login" />}>
            <Route element={<RoleBasedRoute allowedRoles={["customer"]} fallbackPath="/customer/login" />}>
              <Route element={<CustomerLayout />}>
                <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                <Route path="/customer/book-ride" element={<BookRidePage />} />
                <Route path="/customer/my-rides" element={<MyRidesPage />} />
                <Route path="/customer/ride/:id" element={<RideDetailPage />} />
                <Route path="/customer/payments" element={<CustomerPaymentsPage />} />
                <Route path="/customer/profile" element={<CustomerProfilePage />} />
                <Route path="/customer/notifications" element={<CustomerNotificationsPage />} />
                <Route path="/customer/support" element={<CustomerSupportPage />} />
              </Route>
            </Route>
          </Route>

          {/* Rider / Driver Protected Routes */}
          <Route element={<ProtectedRoute loginPath="/rider/login" />}>
            <Route
              element={<RoleBasedRoute allowedRoles={["rider", "driver"]} fallbackPath="/rider/login" />}
            >
              <Route element={<RiderLayout />}>
                <Route path="/rider/dashboard" element={<RiderDashboardPage />} />
                <Route path="/rider/requests" element={<RiderRequestsPage />} />
                <Route path="/rider/active-ride" element={<RiderActiveRidePage />} />
                <Route path="/rider/earnings" element={<RiderEarningsPage />} />
                <Route path="/rider/history" element={<RiderHistoryPage />} />
                <Route path="/rider/vehicles" element={<RiderVehiclesPage />} />
                <Route path="/rider/documents" element={<RiderDocumentsPage />} />
                <Route path="/rider/profile" element={<RiderProfilePage />} />
                <Route path="/rider/notifications" element={<RiderNotificationsPage />} />
              </Route>
            </Route>
          </Route>

          {/* Manager / Admin Protected Routes (No public signup) */}
          <Route element={<ProtectedRoute loginPath="/manager/login" />}>
            <Route
              element={<RoleBasedRoute allowedRoles={["manager", "admin"]} fallbackPath="/manager/login" />}
            >
              <Route element={<ManagerLayout />}>
                <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
                <Route path="/manager/customers" element={<ManagerCustomersPage />} />
                <Route path="/manager/drivers" element={<ManagerDriversPage />} />
                <Route path="/manager/drivers/:id" element={<ManagerDriverDetailPage />} />
                <Route path="/manager/bookings" element={<ManagerBookingsPage />} />
                <Route path="/manager/vehicles" element={<ManagerVehiclesPage />} />
                <Route path="/manager/payments" element={<ManagerPaymentsPage />} />
                <Route path="/manager/reports" element={<ManagerReportsPage />} />
                <Route path="/manager/coupons" element={<ManagerCouponsPage />} />
                <Route path="/manager/reviews" element={<ManagerReviewsPage />} />
                <Route path="/manager/support" element={<ManagerSupportPage />} />
                <Route path="/manager/settings" element={<ManagerSettingsPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </ErrorBoundary>
  );
}
