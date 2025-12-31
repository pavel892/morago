import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/Auth/useAuth';
import React from 'react';

type Props = {
  children: React.ReactNode;
};

export const AdminRoute = ({ children }: Props) => {
  const auth = useAuth();

  if (!auth.token || auth.role !== 'ROLE_ADMIN') {
    return <Navigate to="/login" replace />;
  }

  return children;
};