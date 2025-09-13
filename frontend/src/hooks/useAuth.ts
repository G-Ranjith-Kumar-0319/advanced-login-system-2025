import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';
import { 
  login, 
  register, 
  logout, 
  checkAuthStatus, 
  forgotPassword, 
  resetPassword, 
  verifyEmail, 
  resendVerification,
  clearError,
  updateUser
} from '../store/slices/authSlice';
import { useCallback } from 'react';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading, error } = useSelector((state: RootState) => state.auth);

  const handleLogin = useCallback(async (credentials: { email: string; password: string }) => {
    const result = await dispatch(login(credentials));
    return result;
  }, [dispatch]);

  const handleRegister = useCallback(async (userData: any) => {
    const result = await dispatch(register(userData));
    return result;
  }, [dispatch]);

  const handleLogout = useCallback(async () => {
    await dispatch(logout());
  }, [dispatch]);

  const handleCheckAuthStatus = useCallback(async () => {
    await dispatch(checkAuthStatus());
  }, [dispatch]);

  const handleForgotPassword = useCallback(async (email: string) => {
    const result = await dispatch(forgotPassword({ email }));
    return result;
  }, [dispatch]);

  const handleResetPassword = useCallback(async (token: string, newPassword: string) => {
    const result = await dispatch(resetPassword({ token, newPassword }));
    return result;
  }, [dispatch]);

  const handleVerifyEmail = useCallback(async (token: string) => {
    const result = await dispatch(verifyEmail({ token }));
    return result;
  }, [dispatch]);

  const handleResendVerification = useCallback(async (email: string) => {
    const result = await dispatch(resendVerification({ email }));
    return result;
  }, [dispatch]);

  const handleClearError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleUpdateUser = useCallback((userData: any) => {
    dispatch(updateUser(userData));
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    checkAuthStatus: handleCheckAuthStatus,
    forgotPassword: handleForgotPassword,
    resetPassword: handleResetPassword,
    verifyEmail: handleVerifyEmail,
    resendVerification: handleResendVerification,
    clearError: handleClearError,
    updateUser: handleUpdateUser,
    isPatient: user?.role === 'patient',
    isDoctor: user?.role === 'doctor',
    isAdmin: user?.role === 'admin' || user?.role === 'super_admin',
    isSuperAdmin: user?.role === 'super_admin',
  };
};
