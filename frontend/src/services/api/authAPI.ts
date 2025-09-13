import { apiClient } from "./apiClient";
import { mockAuthAPI, isBackendAvailable } from "./mockAuthAPI";
import {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  ForgotPasswordData,
  ResetPasswordData,
  VerifyEmailData,
  ResendVerificationData,
  ChangePasswordData,
  UpdateProfileData,
  HealthProfileData,
  User,
} from "../../types/auth";

// Utility function to check if we're using mock tokens
const isUsingMockToken = (): boolean => {
  const token = localStorage.getItem("accessToken");
  return token ? token.startsWith("mock_") : false;
};

export const authAPI = {
  // Authentication
  login: async (
    credentials: LoginCredentials
  ): Promise<{ data: AuthResponse }> => {
    // Only use backend for login - no mock fallback
    const response = await apiClient.post("/auth/login", credentials);
    return response;
  },

  register: async (userData: RegisterData): Promise<{ data: AuthResponse }> => {
    // Only use backend for registration - no mock fallback
    const response = await apiClient.post("/auth/register", userData);
    return response;
  },

  logout: async (): Promise<void> => {
    try {
      // Check if we're using a mock token
      if (isUsingMockToken()) {
        // Using mock token, use mock API
        return await mockAuthAPI.logout();
      }

      // Try backend first
      await apiClient.post("/auth/logout");
    } catch (error: any) {
      // If backend fails, use mock API
      console.warn("Backend logout failed, using mock API:", error.message);
      return await mockAuthAPI.logout();
    }
  },

  refreshToken: async (): Promise<{ data: { accessToken: string } }> => {
    try {
      // Check if we're using a mock token
      if (isUsingMockToken()) {
        // Using mock token, use mock API
        return await mockAuthAPI.refreshToken();
      }

      // Try backend first
      const response = await apiClient.post("/auth/refresh");
      return response;
    } catch (error: any) {
      // If backend fails, use mock API
      console.warn("Backend refresh failed, using mock API:", error.message);
      return await mockAuthAPI.refreshToken();
    }
  },

  getProfile: async (): Promise<{ data: { user: User } }> => {
    try {
      // Check if we're using a mock token
      if (isUsingMockToken()) {
        // Using mock token, use mock API
        return await mockAuthAPI.getProfile();
      }

      // Try backend first
      const response = await apiClient.get("/auth/profile");
      return response;
    } catch (error: any) {
      // If backend fails, use mock API
      console.warn("Backend profile failed, using mock API:", error.message);
      return await mockAuthAPI.getProfile();
    }
  },

  // Password management
  forgotPassword: async (data: ForgotPasswordData): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock forgot password for:", data.email);
  },

  resetPassword: async (data: ResetPasswordData): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock reset password");
  },

  changePassword: async (data: ChangePasswordData): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock change password");
  },

  // Email verification
  verifyEmail: async (data: VerifyEmailData): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock verify email:", data.token);
  },

  resendVerification: async (data: ResendVerificationData): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock resend verification for:", data.email);
  },

  // Profile management
  updateProfile: async (
    data: UpdateProfileData
  ): Promise<{ data: { user: User } }> => {
    // Mock implementation - return current user data
    const mockResponse = await mockAuthAPI.getProfile();
    return mockResponse;
  },

  uploadAvatar: async (
    file: File
  ): Promise<{ data: { profileImage: string } }> => {
    // Mock implementation - simulate successful upload
    console.log("Mock upload avatar:", file.name);
    return { data: { profileImage: "mock-avatar-url.jpg" } };
  },

  getHealthProfile: async (): Promise<{ data: HealthProfileData }> => {
    // Mock implementation - return empty health profile
    console.log("Mock get health profile");
    return {
      data: {
        bloodType: "",
        allergies: [],
        medications: [],
        medicalConditions: [],
        emergencyContact: {
          name: "",
          phone: "",
          relationship: "",
        },
      },
    };
  },

  updateHealthProfile: async (
    data: HealthProfileData
  ): Promise<{ data: HealthProfileData }> => {
    // Mock implementation - just return the same data
    console.log("Mock update health profile");
    return { data };
  },

  // Notification preferences
  updateNotificationPreferences: async (preferences: {
    email: boolean;
    sms: boolean;
    push: boolean;
    appointmentReminders: boolean;
    paymentAlerts: boolean;
    prescriptionReady: boolean;
  }): Promise<void> => {
    // Mock implementation - just simulate success
    console.log("Mock update notification preferences:", preferences);
  },
};
