import React, { useState } from "react";
import { motion } from "framer-motion";

const DemoCredentials: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      className="position-fixed bottom-0 end-0 p-3 z-50"
    >
      <div className="card border-0 shadow-lg" style={{ maxWidth: "300px" }}>
        <div className="card-header bg-info text-white">
          <div className="d-flex justify-content-between align-items-center">
            <h6 className="mb-0">
              <i className="bi bi-info-circle me-2"></i>
              Demo Credentials
            </h6>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={() => setIsVisible(false)}
              aria-label="Close"
            ></button>
          </div>
        </div>
        <div className="card-body p-3">
          <p className="mb-2 small text-muted">
            Since backend is offline, you can use these demo accounts:
          </p>

          <div className="mb-3">
            <strong className="text-success">Patient:</strong>
            <div className="small text-muted">
              Email: john.doe@example.com
              <br />
              Password: any 6+ characters
            </div>
          </div>

          <div className="mb-2">
            <strong className="text-primary">Doctor:</strong>
            <div className="small text-muted">
              Email: sarah.smith@example.com
              <br />
              Password: any 6+ characters
            </div>
          </div>

          <div className="alert alert-info alert-sm p-2 mb-0">
            <small>
              <i className="bi bi-lightbulb me-1"></i>
              Or register a new account - it will work with mock data!
            </small>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DemoCredentials;
