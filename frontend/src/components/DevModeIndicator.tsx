import React, { useState, useEffect } from "react";
import { isBackendAvailable } from "../services/api/mockAuthAPI";

const DevModeIndicator: React.FC = () => {
  const [isBackendOnline, setIsBackendOnline] = useState<boolean | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const checkBackendStatus = async () => {
      const available = await isBackendAvailable();
      setIsBackendOnline(available);
    };

    checkBackendStatus();

    // Check every 30 seconds
    const interval = setInterval(checkBackendStatus, 30000);

    return () => clearInterval(interval);
  }, []);

  // Only show in development mode
  if (process.env.NODE_ENV === "production" || !isVisible) {
    return null;
  }

  return (
    <div className={`position-fixed bottom-0 start-0 p-3 z-50`}>
      <div
        className={`alert alert-${isBackendOnline ? "success" : "warning"} alert-dismissible fade show shadow-lg`}
        role="alert"
      >
        <div className="d-flex align-items-center">
          <i
            className={`bi bi-${isBackendOnline ? "wifi" : "wifi-off"} me-2`}
          ></i>
          <div>
            <strong>
              {isBackendOnline ? "Backend Online" : "Development Mode"}
            </strong>
            <br />
            <small>
              {isBackendOnline
                ? "Connected to backend server"
                : "Using mock API - Backend offline"}
            </small>
          </div>
        </div>
        <button
          type="button"
          className="btn-close"
          onClick={() => setIsVisible(false)}
          aria-label="Close"
        ></button>
      </div>
    </div>
  );
};

export default DevModeIndicator;
