import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import AuthLayout from "../components/AuthLayout";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Forgot Password" 
      subtitle="Enter your email and we'll send you a reset link."
      isSignup={false}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {message && <div className="p-4 bg-green-50 border-l-4 border-green-500 text-green-700 text-sm">{message}</div>}
        {error && <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm">{error}</div>}
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email address</label>
          <input 
            type="email" required placeholder="sajid@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <button 
          type="submit" disabled={loading}
          className="w-full py-4 px-4 bg-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 disabled:opacity-70 flex justify-center items-center"
        >
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
      
      <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-100 pt-6">
        Remember your password? <Link to="/login" className="font-semibold text-blue-600 hover:text-purple-600">Back to Login</Link>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;