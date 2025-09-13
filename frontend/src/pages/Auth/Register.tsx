import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { motion } from "framer-motion";
import { useAuth } from "../../hooks/useAuth";
import { useBootstrapTheme } from "../../theme/BootstrapThemeProvider";

const schema = yup.object({
  firstName: yup
    .string()
    .min(2, "First name must be at least 2 characters")
    .max(50, "First name must be no more than 50 characters")
    .required("First name is required"),
  lastName: yup
    .string()
    .min(2, "Last name must be at least 2 characters")
    .max(50, "Last name must be no more than 50 characters")
    .required("Last name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  phone: yup
    .string()
    .matches(/^\+?[\d\s\-\(\)]+$/, "Invalid phone number")
    .min(10, "Phone number must be at least 10 characters")
    .max(20, "Phone number must be no more than 20 characters")
    .required("Phone number is required"),
  role: yup
    .string()
    .oneOf(["patient", "doctor"], "Please select a valid role")
    .required("Role is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number"
    )
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
  acceptTerms: yup
    .boolean()
    .oneOf([true], "You must accept the terms and conditions"),
});

type RegisterFormData = yup.InferType<typeof schema>;

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const {
    register: registerUser,
    isLoading,
    error,
    clearError,
    isAuthenticated,
    user,
  } = useAuth();
  const { addNotification } = useBootstrapTheme();
  const navigate = useNavigate();

  // Debug authentication state
  console.log("Register component - Auth state:", {
    isAuthenticated,
    user,
    error,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: yupResolver(schema),
  });

  const watchedPassword = watch("password");

  const onSubmit = async (data: RegisterFormData) => {
    try {
      clearError();
      const { confirmPassword, acceptTerms, ...registerData } = data;

      const result = await registerUser(registerData);

      console.log("Registration result:", result);

      if (result.type.endsWith("/fulfilled")) {
        console.log("Registration successful, redirecting to login");
        addNotification({
          type: "success",
          title: "Registration Successful!",
          message: "Please check your email to verify your account.",
        });
        navigate("/login");
      } else {
        console.log("Registration failed:", result.payload);
        const errorMessage =
          result.payload || "Registration failed. Please try again.";
        addNotification({
          type: "danger",
          title: "Registration Failed",
          message: errorMessage,
        });
        // Don't navigate anywhere - stay on register page
      }
    } catch (error) {
      console.error("Registration error:", error);
      addNotification({
        type: "danger",
        title: "Registration Failed",
        message: "An unexpected error occurred. Please try again.",
      });
    }
  };

  const getPasswordStrength = (password: string) => {
    if (!password) return { strength: 0, label: "", color: "" };

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const strengthLevels = [
      { strength: 1, label: "Very Weak", color: "danger" },
      { strength: 2, label: "Weak", color: "warning" },
      { strength: 3, label: "Fair", color: "info" },
      { strength: 4, label: "Good", color: "success" },
      { strength: 5, label: "Strong", color: "success" },
    ];

    return (
      strengthLevels[strength - 1] || { strength: 0, label: "", color: "" }
    );
  };

  const passwordStrength = getPasswordStrength(watchedPassword || "");

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="card border-0 shadow-lg rounded-3"
            >
              <div className="card-header bg-primary text-white text-center py-4">
                <h4 className="mb-0 fw-bold">
                  <i className="bi bi-person-plus me-2"></i>
                  Create Account
                </h4>
                <p className="mb-0 opacity-75">
                  Fill in your information below
                </p>
              </div>

              <div className="card-body p-4">
                {error && (
                  <div className="alert alert-danger d-flex align-items-center mb-4">
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    <div>
                      <strong>Registration Failed:</strong> {error}
                    </div>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="needs-validation"
                >
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label
                        htmlFor="firstName"
                        className="form-label fw-semibold"
                      >
                        <i className="bi bi-person me-2 text-primary"></i>
                        First Name
                      </label>
                      <input
                        {...register("firstName")}
                        type="text"
                        className={`form-control ${errors.firstName ? "is-invalid" : ""}`}
                        placeholder="Enter your first name"
                      />
                      {errors.firstName && (
                        <div className="invalid-feedback">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.firstName.message}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label
                        htmlFor="lastName"
                        className="form-label fw-semibold"
                      >
                        <i className="bi bi-person me-2 text-primary"></i>
                        Last Name
                      </label>
                      <input
                        {...register("lastName")}
                        type="text"
                        className={`form-control ${errors.lastName ? "is-invalid" : ""}`}
                        placeholder="Enter your last name"
                      />
                      {errors.lastName && (
                        <div className="invalid-feedback">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.lastName.message}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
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

                    <div className="col-12">
                      <label htmlFor="phone" className="form-label fw-semibold">
                        <i className="bi bi-phone me-2 text-primary"></i>
                        Phone Number
                      </label>
                      <input
                        {...register("phone")}
                        type="tel"
                        className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                        placeholder="Enter your phone number"
                      />
                      {errors.phone && (
                        <div className="invalid-feedback">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.phone.message}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <label htmlFor="role" className="form-label fw-semibold">
                        <i className="bi bi-person-badge me-2 text-primary"></i>
                        I am a
                      </label>
                      <select
                        {...register("role")}
                        className={`form-select ${errors.role ? "is-invalid" : ""}`}
                      >
                        <option value="">Select your role</option>
                        <option value="patient">👤 Patient</option>
                        <option value="doctor">👨‍⚕️ Doctor</option>
                      </select>
                      {errors.role && (
                        <div className="invalid-feedback">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.role.message}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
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
                          placeholder="Create a strong password"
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
                      {watchedPassword && (
                        <div className="mt-2">
                          <div className="progress" style={{ height: "4px" }}>
                            <div
                              className={`progress-bar bg-${passwordStrength.color}`}
                              style={{
                                width: `${(passwordStrength.strength / 5) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <small className={`text-${passwordStrength.color}`}>
                            Password strength: {passwordStrength.label}
                          </small>
                        </div>
                      )}
                      {errors.password && (
                        <div className="invalid-feedback d-block">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.password.message}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <label
                        htmlFor="confirmPassword"
                        className="form-label fw-semibold"
                      >
                        <i className="bi bi-lock-fill me-2 text-primary"></i>
                        Confirm Password
                      </label>
                      <div className="input-group">
                        <input
                          {...register("confirmPassword")}
                          type={showConfirmPassword ? "text" : "password"}
                          className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                          placeholder="Confirm your password"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          <i
                            className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}
                          ></i>
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <div className="invalid-feedback d-block">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          {errors.confirmPassword.message}
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          {...register("acceptTerms")}
                          className={`form-check-input ${errors.acceptTerms ? "is-invalid" : ""}`}
                          type="checkbox"
                          id="acceptTerms"
                        />
                        <label
                          className="form-check-label"
                          htmlFor="acceptTerms"
                        >
                          I agree to the{" "}
                          <Link
                            to="/terms"
                            className="text-primary text-decoration-none"
                          >
                            Terms and Conditions
                          </Link>{" "}
                          and{" "}
                          <Link
                            to="/privacy"
                            className="text-primary text-decoration-none"
                          >
                            Privacy Policy
                          </Link>
                        </label>
                        {errors.acceptTerms && (
                          <div className="invalid-feedback d-block">
                            <i className="bi bi-exclamation-circle me-1"></i>
                            {errors.acceptTerms.message}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="col-12">
                      <motion.button
                        type="submit"
                        disabled={isLoading}
                        className="btn btn-primary w-100 py-3"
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
                            Creating Account...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-person-plus me-2"></i>
                            Create Account
                          </>
                        )}
                      </motion.button>
                    </div>
                  </div>
                </form>
              </div>

              <div className="card-footer bg-light text-center py-3">
                <p className="mb-0 text-muted">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-primary fw-semibold text-decoration-none"
                  >
                    Sign in here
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
