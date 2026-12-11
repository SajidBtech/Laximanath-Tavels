import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

const AdminLogin = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      
      // Check if the user has the admin role
      if (data.user.role !== "admin") {
        setError("Access Denied. You are not an administrator.");
        localStorage.removeItem("token"); 
      } else {
        nav("/admin"); // Redirect to admin dashboard
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Admin Portal" 
      subtitle="Secure login for Laxminath staff only."
      isSignup={false} 
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-sm flex items-center">
            {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Admin Email</label>
          <input 
            type="email" 
            required 
            placeholder="admin@laxminath.com"
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
          <input 
            type="password" 
            required 
            placeholder="••••••••"
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-4 px-4 bg-slate-900 hover:bg-blue-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg disabled:opacity-70 flex justify-center items-center mt-2"
        >
          {loading ? "Authenticating..." : "Login to Admin Panel"}
        </button>
      </form>
      
      <div className="mt-8 text-center text-sm text-gray-500 border-t border-gray-100 pt-6">
        <a href="/login" className="font-semibold text-blue-600 hover:text-purple-600">Return to Customer Site</a>
      </div>
    </AuthLayout>
  );
};

// THIS LINE IS CRUCIAL
export default AdminLogin;