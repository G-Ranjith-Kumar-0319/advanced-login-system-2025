import React from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { Link } from "react-router-dom";

export default function DoctorDashboard() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-light">
      <div className="container-fluid py-4">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="row mb-4"
        >
          <div className="col-12">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <div className="d-flex align-items-center">
                  <div className="flex-shrink-0">
                    <div className="avatar avatar-lg bg-primary text-white rounded-circle d-flex align-items-center justify-content-center">
                      <i className="bi bi-person-badge fs-4"></i>
                    </div>
                  </div>
                  <div className="flex-grow-1 ms-3">
                    <h1 className="h3 mb-1 text-dark">
                      Welcome, Dr. {user?.lastName}!
                    </h1>
                    <p className="text-muted mb-0">
                      Here's your practice overview for today.
                    </p>
                  </div>
                  <div className="flex-shrink-0">
                    <span className="badge bg-success fs-6">
                      <i className="bi bi-check-circle me-1"></i>
                      Doctor
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="row"
        >
          <div className="col-lg-3 col-md-6 mb-3">
            <Link to="/doctor/schedule" className="text-decoration-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="card border-0 shadow-sm h-100"
              >
                <div className="card-body text-center p-4">
                  <div className="avatar avatar-lg bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3">
                    <i className="bi bi-calendar-week fs-4"></i>
                  </div>
                  <h5 className="mb-2 text-dark">My Schedule</h5>
                  <p className="text-muted mb-0">View your schedule</p>
                </div>
              </motion.div>
            </Link>
          </div>

          <div className="col-lg-3 col-md-6 mb-3">
            <Link to="/doctor/patients" className="text-decoration-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="card border-0 shadow-sm h-100"
              >
                <div className="card-body text-center p-4">
                  <div className="avatar avatar-lg bg-info text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3">
                    <i className="bi bi-people fs-4"></i>
                  </div>
                  <h5 className="mb-2 text-dark">My Patients</h5>
                  <p className="text-muted mb-0">Manage your patients</p>
                </div>
              </motion.div>
            </Link>
          </div>

          <div className="col-lg-3 col-md-6 mb-3">
            <Link to="/doctor/appointments" className="text-decoration-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="card border-0 shadow-sm h-100"
              >
                <div className="card-body text-center p-4">
                  <div className="avatar avatar-lg bg-success text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3">
                    <i className="bi bi-calendar-check fs-4"></i>
                  </div>
                  <h5 className="mb-2 text-dark">Appointments</h5>
                  <p className="text-muted mb-0">View appointments</p>
                </div>
              </motion.div>
            </Link>
          </div>

          <div className="col-lg-3 col-md-6 mb-3">
            <Link to="/doctor/prescriptions" className="text-decoration-none">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="card border-0 shadow-sm h-100"
              >
                <div className="card-body text-center p-4">
                  <div className="avatar avatar-lg bg-warning text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3">
                    <i className="bi bi-prescription2 fs-4"></i>
                  </div>
                  <h5 className="mb-2 text-dark">Prescriptions</h5>
                  <p className="text-muted mb-0">Write prescriptions</p>
                </div>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
