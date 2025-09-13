import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { RootState } from "../../store";
import { toggleSidebar } from "../../store/slices/uiSlice";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import ThemeSelector from "../Theme/ThemeSelector";

const Sidebar: React.FC = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { user } = useAuth();
  const { theme, toggleTheme, currentTheme } = useTheme();
  const { sidebarOpen } = useSelector((state: RootState) => state.ui);
  const [isThemeSelectorOpen, setIsThemeSelectorOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: `/${user?.role}/dashboard`, icon: "🏠" },
    { name: "Appointments", href: `/${user?.role}/appointments`, icon: "📅" },
    { name: "Patients", href: `/${user?.role}/patients`, icon: "👥" },
    { name: "Prescriptions", href: `/${user?.role}/prescriptions`, icon: "💊" },
    { name: "Analytics", href: `/${user?.role}/analytics`, icon: "📊" },
  ];

  return (
    <div
      className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-2xl border-r border-gray-200/50 dark:border-gray-700/50 transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200/50 dark:border-gray-700/50 bg-gradient-to-r from-indigo-500/10 to-purple-500/10">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">🏥</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              DoctorApp
            </h1>
          </div>
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="lg:hidden p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25"
                    : "text-gray-600 hover:bg-gradient-to-r hover:from-gray-50 hover:to-indigo-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gradient-to-r dark:hover:from-gray-800 dark:hover:to-indigo-900/20 dark:hover:text-white"
                }`}
              >
                <span
                  className={`mr-3 text-lg transition-transform duration-200 ${
                    isActive ? "scale-110" : "group-hover:scale-105"
                  }`}
                >
                  {item.icon}
                </span>
                {item.name}
                {isActive && (
                  <div className="ml-auto w-2 h-2 bg-white rounded-full opacity-80"></div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Theme toggle and user info */}
        <div className="p-4 border-t border-gray-200/50 dark:border-gray-700/50">
          <div className="space-y-3 mb-4">
            {/* Theme Selector Button */}
            <button
              onClick={() => setIsThemeSelectorOpen(true)}
              className="w-full flex items-center space-x-3 p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                style={{
                  background:
                    currentTheme?.gradients?.primary ||
                    "linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)",
                }}
              >
                🎨
              </div>
              <span className="text-sm font-medium">Theme Settings</span>
            </button>

            {/* Quick Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="w-full flex items-center space-x-3 p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
            >
              <div className="w-6 h-6 rounded-full flex items-center justify-center">
                {theme === "dark" ? "☀️" : "🌙"}
              </div>
              <span className="text-sm font-medium">
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </span>
            </button>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-3">
            <div
              className="h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
              style={{
                background:
                  currentTheme?.gradients?.primary ||
                  "linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)",
              }}
            >
              {user?.firstName?.[0]}
              {user?.lastName?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {user?.role
                  ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
                  : ""}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Theme Selector Modal */}
      <ThemeSelector
        isOpen={isThemeSelectorOpen}
        onClose={() => setIsThemeSelectorOpen(false)}
      />
    </div>
  );
};

export default Sidebar;
