import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  // If no user, or user is not admin, redirect to Admin Login
  if (!user || user.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }
  
  return children;
};

export default AdminRoute;