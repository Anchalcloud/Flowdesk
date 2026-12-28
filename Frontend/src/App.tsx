
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardLayout from "./components/layout/DashboardLayout";
import ProtectedRoute from "./components/ProtectedRoute.tsx";

import Login from "./pages/Login";
import Register from "./pages/Register.tsx";
import Dashboard from "./pages/Dashboard";
import Notifications from "./pages/Notifications";
import Requests from "./pages/Requests";
import RequestDetails from "./pages/RequestDetails";
import ForgotPassword from "./pages/ForgotPassword.tsx";
import ResetPassword from "./pages/ResetPassword.tsx";
import Departments from "./pages/Departments";
import Users from "./pages/Users";
import RoleProtectedRoute from "./components/RoleProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Authentication pages - Public */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Dashboard layout - Public */}
        <Route element={<DashboardLayout />}>
          
          {/* Public Dashboard */}
          <Route path="/" element={<Dashboard />} />

          {/* Role Protected pages */}
          <Route element={<RoleProtectedRoute allowedRole="ADMIN" />}>
              <Route path="/users" element={<Users />} />
          </Route>

          {/* Protected pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/requestsdetails" element={<RequestDetails />} />
            <Route path="/requests/:id" element={<RequestDetails />} />
            <Route path="/departments" element={<Departments />} />
          </Route>

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
