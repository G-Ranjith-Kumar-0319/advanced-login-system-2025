import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "aos/dist/aos.css";
import AOS from "aos";

interface BootstrapThemeContextType {
  theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, "id">) => void;
  removeNotification: (id: string) => void;
}

interface Notification {
  id: string;
  type: "success" | "danger" | "warning" | "info";
  title: string;
  message: string;
  duration?: number;
}

const BootstrapThemeContext = createContext<
  BootstrapThemeContextType | undefined
>(undefined);

interface BootstrapThemeProviderProps {
  children: ReactNode;
}

export const BootstrapThemeProvider: React.FC<BootstrapThemeProviderProps> = ({
  children,
}) => {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Initialize AOS (Animate On Scroll)
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: "ease-in-out",
      once: true,
      mirror: false,
    });
  }, []);

  // Load theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem("bootstrap-theme") as
      | "light"
      | "dark"
      | null;
    const savedSidebarState = localStorage.getItem("sidebar-collapsed");

    if (savedTheme) {
      setTheme(savedTheme);
    }

    if (savedSidebarState) {
      setSidebarCollapsed(savedSidebarState === "true");
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("bootstrap-theme", theme);

    // Update body class for additional styling
    document.body.classList.toggle("dark-theme", theme === "dark");
  }, [theme]);

  // Apply sidebar state
  useEffect(() => {
    document.body.classList.toggle("sidebar-collapsed", sidebarCollapsed);
    localStorage.setItem("sidebar-collapsed", sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  const addNotification = (notification: Omit<Notification, "id">) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration || 5000,
    };

    setNotifications((prev) => [...prev, newNotification]);

    // Auto remove notification
    if (newNotification.duration > 0) {
      setTimeout(() => {
        removeNotification(id);
      }, newNotification.duration);
    }
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) =>
      prev.filter((notification) => notification.id !== id)
    );
  };

  const value: BootstrapThemeContextType = {
    theme,
    setTheme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    notifications,
    addNotification,
    removeNotification,
  };

  return (
    <BootstrapThemeContext.Provider value={value}>
      {children}
      <NotificationContainer
        notifications={notifications}
        onRemove={removeNotification}
      />
    </BootstrapThemeContext.Provider>
  );
};

// Notification Container Component
const NotificationContainer: React.FC<{
  notifications: Notification[];
  onRemove: (id: string) => void;
}> = ({ notifications, onRemove }) => {
  return (
    <div className="position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`alert alert-${notification.type} alert-dismissible fade show mb-3 shadow-lg`}
          role="alert"
          style={{ minWidth: "300px" }}
        >
          <div className="d-flex align-items-center">
            <i
              className={`bi bi-${getNotificationIcon(notification.type)} me-2 fs-5`}
            ></i>
            <div>
              <h6 className="alert-heading mb-1">{notification.title}</h6>
              <p className="mb-0 small">{notification.message}</p>
            </div>
          </div>
          <button
            type="button"
            className="btn-close"
            onClick={() => onRemove(notification.id)}
            aria-label="Close"
          ></button>
        </div>
      ))}
    </div>
  );
};

const getNotificationIcon = (type: string): string => {
  switch (type) {
    case "success":
      return "check-circle-fill";
    case "danger":
      return "exclamation-triangle-fill";
    case "warning":
      return "exclamation-circle-fill";
    case "info":
      return "info-circle-fill";
    default:
      return "info-circle-fill";
  }
};

export const useBootstrapTheme = (): BootstrapThemeContextType => {
  const context = useContext(BootstrapThemeContext);
  if (context === undefined) {
    throw new Error(
      "useBootstrapTheme must be used within a BootstrapThemeProvider"
    );
  }
  return context;
};
