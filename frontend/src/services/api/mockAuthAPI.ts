import {
  RegisterData,
  LoginCredentials,
  AuthResponse,
  User,
} from "../../types/auth";

// Mock data for development
const mockUsers: User[] = [
  {
    id: "1",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+1234567890",
    role: "patient",
    isActive: true,
    isEmailVerified: true,
    isPhoneVerified: true,
    profileImage: undefined,
    dateOfBirth: "1990-01-01",
    gender: "male",
    address: {
      street: "123 Main St",
      city: "New York",
      state: "NY",
      zipCode: "10001",
      country: "USA",
    },
    preferences: {
      language: "en",
      currency: "USD",
      timezone: "America/New_York",
      notifications: {
        email: true,
        sms: true,
        push: true,
      },
    },
    emergencyContact: {
      name: "Jane Doe",
      phone: "+1234567891",
      relationship: "Spouse",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    firstName: "Dr. Sarah",
    lastName: "Smith",
    email: "sarah.smith@example.com",
    phone: "+1234567892",
    role: "doctor",
    isActive: true,
    isEmailVerified: true,
    isPhoneVerified: true,
    profileImage: undefined,
    dateOfBirth: "1985-05-15",
    gender: "female",
    address: {
      street: "456 Medical Ave",
      city: "New York",
      state: "NY",
      zipCode: "10002",
      country: "USA",
    },
    preferences: {
      language: "en",
      currency: "USD",
      timezone: "America/New_York",
      notifications: {
        email: true,
        sms: true,
        push: true,
      },
    },
    emergencyContact: {
      name: "Mike Smith",
      phone: "+1234567893",
      relationship: "Husband",
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Generate mock tokens
const generateMockToken = (userId: string): string => {
  return `mock_access_token_${userId}_${Date.now()}`;
};

const generateMockRefreshToken = (userId: string): string => {
  return `mock_refresh_token_${userId}_${Date.now()}`;
};

// Mock API functions
export const mockAuthAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Find user by email
    const user = mockUsers.find((u) => u.email === credentials.email);

    if (!user) {
      throw new Error("Invalid email or password");
    }

    // In a real app, you'd verify the password hash
    if (credentials.password.length < 6) {
      throw new Error("Invalid email or password");
    }

    const accessToken = generateMockToken(user.id);
    const refreshToken = generateMockRefreshToken(user.id);

    return {
      success: true,
      message: "Login successful",
      data: {
        user,
        tokens: {
          accessToken,
          refreshToken,
        },
      },
    };
  },

  register: async (userData: RegisterData): Promise<AuthResponse> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Check if user already exists
    const existingUser = mockUsers.find((u) => u.email === userData.email);
    if (existingUser) {
      throw new Error("User with this email already exists");
    }

    // Create new user
    const newUser: User = {
      id: (mockUsers.length + 1).toString(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      phone: userData.phone,
      role: userData.role || "patient",
      isActive: true,
      isEmailVerified: false, // New users need email verification
      isPhoneVerified: false,
      profileImage: undefined,
      dateOfBirth: userData.dateOfBirth || "",
      gender: userData.gender || "other",
      address: {
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
      },
      preferences: {
        language: "en",
        currency: "USD",
        timezone: "America/New_York",
        notifications: {
          email: true,
          sms: true,
          push: true,
        },
      },
      emergencyContact: {
        name: "",
        phone: "",
        relationship: "",
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Add to mock users array
    mockUsers.push(newUser);

    const accessToken = generateMockToken(newUser.id);
    const refreshToken = generateMockRefreshToken(newUser.id);

    return {
      success: true,
      message: "Registration successful",
      data: {
        user: newUser,
        tokens: {
          accessToken,
          refreshToken,
        },
      },
    };
  },

  getProfile: async (): Promise<{ data: { user: User } }> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Get user from token (simplified)
    const token = localStorage.getItem("accessToken");
    if (!token) {
      throw new Error("No access token");
    }

    // Extract user ID from mock token
    const userId = token.split("_")[2];
    const user = mockUsers.find((u) => u.id === userId);

    if (!user) {
      throw new Error("User not found");
    }

    return {
      data: { user },
    };
  },

  logout: async (): Promise<void> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));
    // Mock logout - just return success
  },

  refreshToken: async (): Promise<{ data: { accessToken: string } }> => {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      throw new Error("No refresh token");
    }

    // Extract user ID from refresh token
    const userId = refreshToken.split("_")[2];
    const newAccessToken = generateMockToken(userId);

    return {
      data: { accessToken: newAccessToken },
    };
  },
};

// Utility function to check if backend is available
export const isBackendAvailable = async (): Promise<boolean> => {
  try {
    // Use relative URLs to leverage Vite proxy and avoid CORS issues
    let backendUrl: string;
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
    ) {
      backendUrl = "/api/auth/login";
    } else {
      // For network access, use the same IP but different port
      const hostname = window.location.hostname;
      const backendPort = "5000";
      backendUrl = `http://${hostname}:${backendPort}/api/auth/login`;
    }

    // Try a simple OPTIONS request to avoid 404 errors
    const response = await fetch(backendUrl, {
      method: "OPTIONS",
      timeout: 1000,
    } as any);

    // If we get any response, backend is running
    return response.status !== undefined;
  } catch (error) {
    // If any network error occurs, assume backend is not available
    return false;
  }
};
