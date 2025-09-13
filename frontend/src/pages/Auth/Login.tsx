import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { useBootstrapTheme } from "../../theme/BootstrapThemeProvider";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

type LoginFormData = yup.InferType<typeof schema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error, clearError } = useAuth();
  const { addNotification } = useBootstrapTheme();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      clearError();
      const result = await login(data);

      console.log("Login result:", result);

      if (result.type.endsWith("/fulfilled")) {
        const user = result.payload?.data?.user;
        if (user) {
          // Redirect based on role
          const redirectPath =
            user.role === "patient"
              ? "/patient/dashboard"
              : user.role === "doctor"
                ? "/doctor/dashboard"
                : user.role === "admin" || user.role === "super_admin"
                  ? "/admin/dashboard"
                  : "/";

          console.log(
            "Login successful, redirecting to:",
            redirectPath,
            "for user:",
            user
          );
          navigate(redirectPath);

          addNotification({
            type: "success",
            title: "Welcome back!",
            message: `Successfully logged in as ${user.firstName} ${user.lastName}`,
          });
        } else {
          console.log("No user data in login response:", result.payload);
          addNotification({
            type: "danger",
            title: "Login Failed",
            message: "Invalid response from server. Please try again.",
          });
          // Don't navigate anywhere - stay on login page
        }
      } else {
        // Login failed - show error and stay on login page
        console.log("Login failed:", result.payload);
        const errorMessage =
          result.payload || "Login failed. Please check your credentials.";
        addNotification({
          type: "danger",
          title: "Login Failed",
          message: errorMessage,
        });
        // Don't navigate anywhere - stay on login page
      }
    } catch (error) {
      console.error("Login error:", error);
      addNotification({
        type: "danger",
        title: "Login Failed",
        message: "An unexpected error occurred. Please try again.",
      });
      // Don't navigate anywhere - stay on login page
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-6 col-lg-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="card border-0 shadow-lg rounded-3"
            >
              <div className="card-header bg-primary text-white text-center py-4">
                <h4 className="mb-0 fw-bold">
                  <i className="bi bi-person-circle me-2"></i>
                  Sign In
                </h4>
                <p className="mb-0 opacity-75">
                  Welcome back! Please sign in to your account
                </p>
              </div>

              <div className="card-body p-4">
                {error && (
                  <div className="alert alert-danger d-flex align-items-center mb-4">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    <div>
                      <strong>Login Failed:</strong> {error}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="needs-validation"
                >
                  <div className="mb-4">
                    <label htmlFor="email" className="form-label fw-semibold">
                      <i className="bi bi-envelope me-2 text-primary"></i>
                      Email Address
                    </label>
                    <input
                      {...register("email")}
                      type="email"
                      className={`form-control ${errors.email ? "is-invalid" : ""}`}
                      placeholder="Enter your email address"
                    />
                    {errors.email && (
                      <div className="invalid-feedback">
                        <i className="bi bi-exclamation-circle me-1"></i>
                        {errors.email.message}
                      </div>
                    )}
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="password"
                      className="form-label fw-semibold"
                    >
                      <i className="bi bi-lock me-2 text-primary"></i>
                      Password
                    </label>
                    <div className="input-group">
                      <input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        className={`form-control ${errors.password ? "is-invalid" : ""}`}
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <i
                          className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
                        ></i>
                      </button>
                    </div>
                    {errors.password && (
                      <div className="invalid-feedback">
                        <i className="bi bi-exclamation-circle me-1"></i>
                        {errors.password.message}
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="rememberMe"
                      />
                      <label className="form-check-label" htmlFor="rememberMe">
                        Remember me
                      </label>
                    </div>
                    <Link
                      to="/forgot-password"
                      className="text-primary text-decoration-none"
                    >
                      Forgot password?
                    </Link>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary w-100 py-3 mb-3"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isLoading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Signing In...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-box-arrow-in-right me-2"></i>
                        Sign In
                      </>
                    )}
                  </motion.button>
                </form>
              </div>

              <div className="card-footer bg-light text-center py-3">
                <p className="mb-0 text-muted">
                  Don't have an account?{" "}
                  <Link
                    to="/register"
                    className="text-primary fw-semibold text-decoration-none"
                  >
                    Sign up here
                  </Link>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
