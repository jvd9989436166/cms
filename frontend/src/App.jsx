import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/common/ProtectedRoute";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import TrackCourier from "./pages/TrackCourier";
import NotFound from "./pages/NotFound";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageCustomers from "./pages/admin/ManageCustomers";
import ManageAgents from "./pages/admin/ManageAgents";
import ManageCouriers from "./pages/admin/ManageCouriers";
import CourierManageDetail from "./pages/admin/CourierManageDetail";
import Reports from "./pages/admin/Reports";
import IssueReports from "./pages/admin/IssueReports";
import AdminProfile from "./pages/admin/Profile";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import BookCourier from "./pages/customer/BookCourier";
import BookingHistory from "./pages/customer/BookingHistory";
import CourierDetails from "./pages/customer/CourierDetails";
import Invoice from "./pages/customer/Invoice";
import CustomerProfile from "./pages/customer/Profile";
import CustomerNotifications from "./pages/customer/Notifications";

import AgentDashboard from "./pages/agent/AgentDashboard";
import AgentProfile from "./pages/agent/Profile";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="d-flex flex-column min-vh-100">
          <Navbar />
          <main className="flex-grow-1">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/track" element={<TrackCourier />} />

              {/* Admin routes */}
              <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/customers" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageCustomers /></ProtectedRoute>} />
              <Route path="/admin/agents" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageAgents /></ProtectedRoute>} />
              <Route path="/admin/couriers" element={<ProtectedRoute allowedRoles={["ADMIN"]}><ManageCouriers /></ProtectedRoute>} />
              <Route path="/admin/couriers/:id" element={<ProtectedRoute allowedRoles={["ADMIN"]}><CourierManageDetail /></ProtectedRoute>} />
              <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={["ADMIN"]}><Reports /></ProtectedRoute>} />
              <Route path="/admin/issues" element={<ProtectedRoute allowedRoles={["ADMIN"]}><IssueReports /></ProtectedRoute>} />
              <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={["ADMIN"]}><AdminProfile /></ProtectedRoute>} />

              {/* Customer routes */}
              <Route path="/customer/dashboard" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><CustomerDashboard /></ProtectedRoute>} />
              <Route path="/customer/book" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><BookCourier /></ProtectedRoute>} />
              <Route path="/customer/bookings" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><BookingHistory /></ProtectedRoute>} />
              <Route path="/customer/couriers/:id" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><CourierDetails /></ProtectedRoute>} />
              <Route path="/customer/couriers/:id/invoice" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><Invoice /></ProtectedRoute>} />
              <Route path="/customer/profile" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><CustomerProfile /></ProtectedRoute>} />
              <Route path="/customer/notifications" element={<ProtectedRoute allowedRoles={["CUSTOMER"]}><CustomerNotifications /></ProtectedRoute>} />

              {/* Agent routes */}
              <Route path="/agent/dashboard" element={<ProtectedRoute allowedRoles={["AGENT"]}><AgentDashboard /></ProtectedRoute>} />
              <Route path="/agent/profile" element={<ProtectedRoute allowedRoles={["AGENT"]}><AgentProfile /></ProtectedRoute>} />

              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
