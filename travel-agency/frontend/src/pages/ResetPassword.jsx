import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import AuthLayout from "../components/AuthLayout";

const ResetPassword = () => {
  const { token } = useParams();
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { newPassword: password });
      alert("Password reset successfully! Please log in.");
      nav("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password. Link may be expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Set New Password" 
      subtitle="Choose a strong new password for your account."
      isSignup={false}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">{error}</div>}
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
          <input 
            type="password" required placeholder="••••••••"
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Confirm New Password</label>
          <input 
            type="password" required placeholder="••••••••"
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <button 
          type="submit" disabled={loading}
          className="w-full py-4 px-4 bg-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 disabled:opacity-70 flex justify-center items-center"
        >
          {loading ? "Resetting..." : "Update Password"}
        </button>
      </form>
      
      <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-100 pt-6">
        <Link to="/login" className="font-semibold text-blue-600 hover:text-purple-600">Back to Login</Link>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;