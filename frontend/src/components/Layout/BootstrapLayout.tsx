import React, { useState, useEffect } from "react";
import {
  Outlet,
  Link,
  useLocation,
  useNavigate,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { useBootstrapTheme } from "../../theme/BootstrapThemeProvider";

// Import page components
const PatientDashboard = React.lazy(
  () => import("../../pages/Patient/Dashboard")
);
const BookAppointment = React.lazy(
  () => import("../../pages/Patient/BookAppointment")
);
const MyAppointments = React.lazy(
  () => import("../../pages/Patient/MyAppointments")
);
const HealthProfile = React.lazy(
  () => import("../../pages/Patient/HealthProfile")
);
const Prescriptions = React.lazy(
  () => import("../../pages/Patient/Prescriptions")
);
const Payments = React.lazy(() => import("../../pages/Patient/Payments"));

const DoctorDashboard = React.lazy(
  () => import("../../pages/Doctor/Dashboard")
);
const DoctorSchedule = React.lazy(() => import("../../pages/Doctor/Schedule"));
const DoctorPatients = React.lazy(() => import("../../pages/Doctor/Patients"));
const DoctorAppointments = React.lazy(
  () => import("../../pages/Doctor/Appointments")
);
const DoctorPrescriptions = React.lazy(
  () => import("../../pages/Doctor/Prescriptions")
);
const DoctorAnalytics = React.lazy(
  () => import("../../pages/Doctor/Analytics")
);

const AdminDashboard = React.lazy(() => import("../../pages/Admin/Dashboard"));
const AdminUsers = React.lazy(() => import("../../pages/Admin/Users"));
const AdminDoctors = React.lazy(() => import("../../pages/Admin/Doctors"));
const AdminAppointments = React.lazy(
  () => import("../../pages/Admin/Appointments")
);
const AdminAnalytics = React.lazy(() => import("../../pages/Admin/Analytics"));
const AdminSettings = React.lazy(() => import("../../pages/Admin/Settings"));

const BootstrapLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { user, logout } = useAuth();
  const { theme, toggleTheme, addNotification } = useBootstrapTheme();
  const location = useLocation();
  const navigate = useNavigate();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      addNotification({
        type: "success",
        title: "Logged Out",
        message: "You have been successfully logged out.",
      });
      navigate("/login");
    } catch (error) {
      addNotification({
        type: "danger",
        title: "Logout Failed",
        message: "An error occurred during logout. Please try again.",
      });
    }
  };

  // Navigation items based on user role
  const getNavigationItems = () => {
    if (!user) return [];

    const baseItems = [
      {
        name: "Dashboard",
        href: `/${user.role}/dashboard`,
        icon: "bi-house-door",
        badge: null,
      },
      {
        name: "Appointments",
        href: `/${user.role}/appointments`,
        icon: "bi-calendar-event",
        badge: user.role === "doctor" ? "3" : null,
      },
    ];

    if (user.role === "patient") {
      return [
        ...baseItems,
        {
          name: "My Doctors",
          href: "/patient/doctors",
          icon: "bi-people",
          badge: null,
        },
        {
          name: "Prescriptions",
          href: "/patient/prescriptions",
          icon: "bi-prescription",
          badge: null,
        },
        {
          name: "Health Profile",
          href: "/patient/health-profile",
          icon: "bi-heart-pulse",
          badge: null,
        },
        {
          name: "Medical Records",
          href: "/patient/records",
          icon: "bi-file-medical",
          badge: null,
        },
      ];
    } else if (user.role === "doctor") {
      return [
        ...baseItems,
        {
          name: "Patients",
          href: "/doctor/patients",
          icon: "bi-people",
          badge: null,
        },
        {
          name: "Prescriptions",
          href: "/doctor/prescriptions",
          icon: "bi-prescription",
          badge: "2",
        },
        {
          name: "Analytics",
          href: "/doctor/analytics",
          icon: "bi-graph-up",
          badge: null,
        },
        {
          name: "Schedule",
          href: "/doctor/schedule",
          icon: "bi-clock",
          badge: null,
        },
      ];
    } else if (user.role === "admin" || user.role === "super_admin") {
      return [
        ...baseItems,
        { name: "Users", href: "/admin/users", icon: "bi-people", badge: null },
        {
          name: "Doctors",
          href: "/admin/doctors",
          icon: "bi-person-badge",
          badge: null,
        },
        {
          name: "Patients",
          href: "/admin/patients",
          icon: "bi-person-heart",
          badge: null,
        },
        {
          name: "Reports",
          href: "/admin/reports",
          icon: "bi-graph-up",
          badge: null,
        },
        {
          name: "Settings",
          href: "/admin/settings",
          icon: "bi-gear",
          badge: null,
        },
      ];
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  console.log("BootstrapLayout rendered", { user, navigationItems });

  return (
    <div className="d-flex min-vh-100">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: sidebarOpen ? 0 : -300 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`sidebar bg-white shadow-lg position-fixed h-100 d-md-block ${
          sidebarOpen ? "show" : ""
        }`}
        style={{ zIndex: 1000, width: "280px" }}
      >
        <div className="p-4">
          {/* Logo */}
          <div className="text-center mb-5">
            <Link to="/" className="text-decoration-none">
              <div className="d-flex align-items-center justify-content-center mb-3">
                <div
                  className="bg-gradient-primary rounded-circle d-flex align-items-center justify-content-center shadow"
                  style={{ width: "50px", height: "50px" }}
                >
                  <i className="bi bi-hospital text-white fs-4"></i>
                </div>
              </div>
              <h4 className="text-gradient fw-bold mb-0">DoctorApp</h4>
              <small className="text-muted">Healthcare Management</small>
            </Link>
          </div>

          {/* User Profile */}
          <div className="text-center mb-4">
            <div className="position-relative d-inline-block">
              <div
                className="bg-gradient-primary rounded-circle d-flex align-items-center justify-content-center shadow"
                style={{ width: "80px", height: "80px" }}
              >
                <span className="text-white fw-bold fs-4">
                  {user?.firstName?.[0]}
                  {user?.lastName?.[0]}
                </span>
              </div>
              <div
                className="position-absolute bottom-0 end-0 bg-success rounded-circle border border-white"
                style={{ width: "20px", height: "20px" }}
              ></div>
            </div>
            <h6 className="mt-3 mb-1 fw-semibold">
              {user?.firstName} {user?.lastName}
            </h6>
            <span
              className={`badge bg-${user?.role === "doctor" ? "info" : user?.role === "admin" ? "warning" : "success"} text-capitalize`}
            >
              {user?.role}
            </span>
          </div>

          {/* Navigation */}
          <nav className="mb-4">
            <ul className="nav flex-column">
              {navigationItems.map((item, index) => (
                <motion.li
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="nav-item mb-1"
                >
                  <Link
                    to={item.href}
                    className={`nav-link d-flex align-items-center py-3 px-3 rounded-custom ${
                      location.pathname === item.href
                        ? "bg-gradient-primary text-white shadow"
                        : "text-dark"
                    }`}
                  >
                    <i className={`${item.icon} me-3 fs-5`}></i>
                    <span className="fw-medium">{item.name}</span>
                    {item.badge && (
                      <span className="badge bg-danger ms-auto">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>

          {/* Theme Toggle */}
          <div className="mt-auto">
            <div className="d-flex align-items-center justify-content-between p-3 bg-light rounded-custom">
              <span className="fw-medium">Dark Mode</span>
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={theme === "dark"}
                  onChange={toggleTheme}
                />
              </div>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-grow-1 d-flex flex-column">
        {/* Header */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="navbar navbar-expand-lg bg-white shadow-sm border-bottom"
        >
          <div className="container-fluid px-4">
            {/* Mobile Menu Button */}
            <button
              className="btn btn-outline-primary d-md-none me-3"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <i className="bi bi-list"></i>
            </button>

            {/* Search Bar */}
            <div className="flex-grow-1 mx-3">
              <div className="input-group" style={{ maxWidth: "500px" }}>
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control border-start-0"
                  placeholder="Search patients, appointments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {/* Header Actions */}
            <div className="d-flex align-items-center">
              {/* Notifications */}
              <div className="dropdown me-3">
                <button
                  className="btn btn-outline-secondary position-relative"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-bell fs-5"></i>
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    3
                  </span>
                </button>
                <div
                  className="dropdown-menu dropdown-menu-end shadow-lg border-0"
                  style={{ width: "300px" }}
                >
                  <div className="dropdown-header">
                    <h6 className="mb-0">Notifications</h6>
                  </div>
                  <div className="dropdown-item">
                    <div className="d-flex align-items-start">
                      <div
                        className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-3"
                        style={{ width: "40px", height: "40px" }}
                      >
                        <i className="bi bi-calendar text-white"></i>
                      </div>
                      <div>
                        <h6 className="mb-1">New Appointment</h6>
                        <p className="mb-0 text-muted small">
                          Patient John Doe scheduled an appointment for tomorrow
                        </p>
                        <small className="text-muted">2 minutes ago</small>
                      </div>
                    </div>
                  </div>
                  <div className="dropdown-item">
                    <div className="d-flex align-items-start">
                      <div
                        className="bg-success rounded-circle d-flex align-items-center justify-content-center me-3"
                        style={{ width: "40px", height: "40px" }}
                      >
                        <i className="bi bi-check-circle text-white"></i>
                      </div>
                      <div>
                        <h6 className="mb-1">Prescription Ready</h6>
                        <p className="mb-0 text-muted small">
                          Your prescription is ready for pickup
                        </p>
                        <small className="text-muted">1 hour ago</small>
                      </div>
                    </div>
                  </div>
                  <div className="dropdown-divider"></div>
                  <div className="text-center">
                    <Link
                      to="/notifications"
                      className="btn btn-outline-primary btn-sm"
                    >
                      View All Notifications
                    </Link>
                  </div>
                </div>
              </div>

              {/* User Menu */}
              <div className="dropdown">
                <button
                  className="btn btn-outline-primary d-flex align-items-center"
                  data-bs-toggle="dropdown"
                >
                  <div
                    className="bg-gradient-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                    style={{ width: "35px", height: "35px" }}
                  >
                    <span className="text-white fw-bold small">
                      {user?.firstName?.[0]}
                      {user?.lastName?.[0]}
                    </span>
                  </div>
                  <span className="d-none d-md-inline">
                    {user?.firstName} {user?.lastName}
                  </span>
                  <i className="bi bi-chevron-down ms-2"></i>
                </button>
                <div className="dropdown-menu dropdown-menu-end shadow-lg border-0">
                  <div className="dropdown-header">
                    <h6 className="mb-0">
                      {user?.firstName} {user?.lastName}
                    </h6>
                    <small className="text-muted">{user?.email}</small>
                  </div>
                  <div className="dropdown-divider"></div>
                  <Link to="/profile" className="dropdown-item">
                    <i className="bi bi-person me-2"></i>
                    Profile
                  </Link>
                  <Link to="/settings" className="dropdown-item">
                    <i className="bi bi-gear me-2"></i>
                    Settings
                  </Link>
                  <Link to="/help" className="dropdown-item">
                    <i className="bi bi-question-circle me-2"></i>
                    Help & Support
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button
                    className="dropdown-item text-danger"
                    onClick={handleLogout}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Main Content Area */}
        <main className="flex-grow-1 bg-light">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="container-fluid p-4"
            >
              <Routes>
                {/* Patient Routes */}
                {user?.role === "patient" && (
                  <>
                    <Route
                      path="/patient"
                      element={<Navigate to="/patient/dashboard" replace />}
                    />
                    <Route
                      path="/patient/dashboard"
                      element={<PatientDashboard />}
                    />
                    <Route
                      path="/patient/book-appointment"
                      element={<BookAppointment />}
                    />
                    <Route
                      path="/patient/appointments"
                      element={<MyAppointments />}
                    />
                    <Route
                      path="/patient/health-profile"
                      element={<HealthProfile />}
                    />
                    <Route
                      path="/patient/prescriptions"
                      element={<Prescriptions />}
                    />
                    <Route path="/patient/payments" element={<Payments />} />
                  </>
                )}

                {/* Doctor Routes */}
                {user?.role === "doctor" && (
                  <>
                    <Route
                      path="/doctor"
                      element={<Navigate to="/doctor/dashboard" replace />}
                    />
                    <Route
                      path="/doctor/dashboard"
                      element={<DoctorDashboard />}
                    />
                    <Route
                      path="/doctor/schedule"
                      element={<DoctorSchedule />}
                    />
                    <Route
                      path="/doctor/patients"
                      element={<DoctorPatients />}
                    />
                    <Route
                      path="/doctor/appointments"
                      element={<DoctorAppointments />}
                    />
                    <Route
                      path="/doctor/prescriptions"
                      element={<DoctorPrescriptions />}
                    />
                    <Route
                      path="/doctor/analytics"
                      element={<DoctorAnalytics />}
                    />
                  </>
                )}

                {/* Admin Routes */}
                {(user?.role === "admin" || user?.role === "super_admin") && (
                  <>
                    <Route
                      path="/admin"
                      element={<Navigate to="/admin/dashboard" replace />}
                    />
                    <Route
                      path="/admin/dashboard"
                      element={<AdminDashboard />}
                    />
                    <Route path="/admin/users" element={<AdminUsers />} />
                    <Route path="/admin/doctors" element={<AdminDoctors />} />
                    <Route
                      path="/admin/appointments"
                      element={<AdminAppointments />}
                    />
                    <Route
                      path="/admin/analytics"
                      element={<AdminAnalytics />}
                    />
                    <Route path="/admin/settings" element={<AdminSettings />} />
                  </>
                )}
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="bg-white border-top py-3">
          <div className="container-fluid px-4">
            <div className="row align-items-center">
              <div className="col-md-6">
                <small className="text-muted">
                  © 2024 DoctorApp. All rights reserved.
                </small>
              </div>
              <div className="col-md-6 text-md-end">
                <small className="text-muted">
                  Version 1.0.0 | Last updated:{" "}
                  {new Date().toLocaleDateString()}
                </small>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-md-none"
          style={{ zIndex: 999 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Custom Styles */}
      <style>{`
        .sidebar {
          transition: transform 0.3s ease;
        }

        .sidebar.show {
          transform: translateX(0);
        }

        .nav-link {
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .nav-link::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 4px;
          background: var(--bs-primary);
          transform: scaleY(0);
          transition: transform 0.3s ease;
        }

        .nav-link:hover::before,
        .nav-link.active::before {
          transform: scaleY(1);
        }

        .nav-link:hover {
          background: rgba(44, 90, 160, 0.1);
          transform: translateX(5px);
        }

        .text-gradient {
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .dropdown-menu {
          border-radius: var(--border-radius-lg);
          padding: 0.5rem;
        }

        .dropdown-item {
          border-radius: var(--border-radius);
          transition: all 0.3s ease;
        }

        .dropdown-item:hover {
          background: var(--gradient-primary);
          color: white;
          transform: translateX(5px);
        }

        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
};

export default BootstrapLayout;
