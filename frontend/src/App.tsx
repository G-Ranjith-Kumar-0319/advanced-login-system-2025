import React, { Suspense, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import { motion, AnimatePresence } from "framer-motion";
import type { AppDispatch } from "./store";

// Lazy load components for better performance
const Layout = React.lazy(() => import("./components/Layout/Layout"));

// Import LoadingSpinner directly since it's used in loading states
import { LoadingSpinner } from "./components/UI/LoadingSpinner";
import BootstrapLayout from "./components/Layout/BootstrapLayout";
import DevModeIndicator from "./components/DevModeIndicator";

// Auth pages
const Login = React.lazy(() => import("./pages/Auth/Login"));
const Register = React.lazy(() => import("./pages/Auth/Register"));
const ForgotPassword = React.lazy(() => import("./pages/Auth/ForgotPassword"));
const ResetPassword = React.lazy(() => import("./pages/Auth/ResetPassword"));
const VerifyEmail = React.lazy(() => import("./pages/Auth/VerifyEmail"));

// Patient pages
const PatientDashboard = React.lazy(() => import("./pages/Patient/Dashboard"));
const BookAppointment = React.lazy(
  () => import("./pages/Patient/BookAppointment")
);
const MyAppointments = React.lazy(
  () => import("./pages/Patient/MyAppointments")
);
const HealthProfile = React.lazy(() => import("./pages/Patient/HealthProfile"));
const Prescriptions = React.lazy(() => import("./pages/Patient/Prescriptions"));
const Payments = React.lazy(() => import("./pages/Patient/Payments"));

// Doctor pages
const DoctorDashboard = React.lazy(() => import("./pages/Doctor/Dashboard"));
const DoctorSchedule = React.lazy(() => import("./pages/Doctor/Schedule"));
const DoctorPatients = React.lazy(() => import("./pages/Doctor/Patients"));
const DoctorAppointments = React.lazy(
  () => import("./pages/Doctor/Appointments")
);
const DoctorPrescriptions = React.lazy(
  () => import("./pages/Doctor/Prescriptions")
);
const DoctorAnalytics = React.lazy(() => import("./pages/Doctor/Analytics"));

// Admin pages
const AdminDashboard = React.lazy(() => import("./pages/Admin/Dashboard"));
const AdminUsers = React.lazy(() => import("./pages/Admin/Users"));
const AdminDoctors = React.lazy(() => import("./pages/Admin/Doctors"));
const AdminAppointments = React.lazy(
  () => import("./pages/Admin/Appointments")
);
const AdminAnalytics = React.lazy(() => import("./pages/Admin/Analytics"));
const AdminSettings = React.lazy(() => import("./pages/Admin/Settings"));

// Public pages
const Home = React.lazy(() => import("./pages/Public/Home"));
const About = React.lazy(() => import("./pages/Public/About"));
const Contact = React.lazy(() => import("./pages/Public/Contact"));
const Doctors = React.lazy(() => import("./pages/Public/Doctors"));
const DoctorProfile = React.lazy(() => import("./pages/Public/DoctorProfile"));

// Error pages
const NotFound = React.lazy(() => import("./pages/Error/NotFound"));
const Unauthorized = React.lazy(() => import("./pages/Error/Unauthorized"));

import { RootState } from "./store";
import { checkAuthStatus } from "./store/slices/authSlice";
import { useTheme } from "./hooks/useTheme";
import { useSocket } from "./hooks/useSocket";

const App: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user, isLoading } = useSelector(
    (state: RootState) => state.auth
  );

  // Debug authentication state
  useEffect(() => {
    console.log("App.tsx - Auth state changed:", {
      isAuthenticated,
      user,
      isLoading,
    });
  }, [isAuthenticated, user, isLoading]);
  const { theme } = useTheme();
  const { initializeSocket } = useSocket();

  // Check authentication status on app load
  useEffect(() => {
    // Only check auth status if we have a token
    const token = localStorage.getItem("accessToken");
    if (token) {
      dispatch(checkAuthStatus());
    }
  }, [dispatch]);

  // Initialize socket connection when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeSocket();
    }
  }, [isAuthenticated, user, initializeSocket]);

  // Set theme class on document
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <div
            className="spinner-border text-primary mb-3"
            role="status"
            style={{ width: "3rem", height: "3rem" }}
          >
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Route protection helper
  const ProtectedRoute: React.FC<{
    children: React.ReactNode;
    allowedRoles?: string[];
  }> = ({ children, allowedRoles = [] }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (allowedRoles.length > 0 && user && !allowedRoles.includes(user.role)) {
      return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
  };

  // Public route helper
  const PublicRoute: React.FC<{ children: React.ReactNode }> = ({
    children,
  }) => {
    if (isAuthenticated) {
      const redirectPath =
        user?.role === "patient"
          ? "/patient/dashboard"
          : user?.role === "doctor"
            ? "/doctor/dashboard"
            : user?.role === "admin"
              ? "/admin/dashboard"
              : "/";
      return <Navigate to={redirectPath} replace />;
    }
    return <>{children}</>;
  };

  return (
    <>
      <Helmet>
        <title>Doctor Appointment CMS</title>
        <meta
          name="description"
          content="Complete Doctor Appointment Booking System"
        />
        <meta
          name="theme-color"
          content={theme === "dark" ? "#1f2937" : "#ffffff"}
        />
      </Helmet>

      <DevModeIndicator />

      <AnimatePresence mode="wait">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorProfile />} />

          {/* Auth Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPassword />
              </PublicRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PublicRoute>
                <ResetPassword />
              </PublicRoute>
            }
          />
          <Route
            path="/verify-email"
            element={
              <PublicRoute>
                <VerifyEmail />
              </PublicRoute>
            }
          />

          {/* Protected Routes with Bootstrap Layout */}
          <Route
            path="/patient/*"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <Suspense
                  fallback={
                    <div className="d-flex justify-content-center align-items-center min-vh-100">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  }
                >
                  <BootstrapLayout />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Doctor Routes */}
          <Route
            path="/doctor/*"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <Suspense
                  fallback={
                    <div className="d-flex justify-content-center align-items-center min-vh-100">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  }
                >
                  <BootstrapLayout />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin", "super_admin"]}>
                <Suspense
                  fallback={
                    <div className="d-flex justify-content-center align-items-center min-vh-100">
                      <div
                        className="spinner-border text-primary"
                        role="status"
                      >
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  }
                >
                  <BootstrapLayout />
                </Suspense>
              </ProtectedRoute>
            }
          />

          {/* Error Routes */}
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default App;
