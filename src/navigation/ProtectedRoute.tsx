import React from 'react';
import { View } from 'react-native';
import { useAuthStore } from '../store/authStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

const ProtectedRoute = ({ children, fallback = <View /> }: ProtectedRouteProps) => {
  const status = useAuthStore((state) => state.status);
  const role = useAuthStore((state) => state.user?.role);

  if (status !== 'authenticated') return <>{fallback}</>;
  if (role !== 'admin') return <>{fallback}</>;
  return <>{children}</>;
};

export default ProtectedRoute;
