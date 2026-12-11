import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom"; // <-- Link is imported here
import AuthLayout from "../components/AuthLayout";

const Login = () => {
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
      await login(email, password);
      nav("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Welcome back" 
      subtitle="Enter your credentials to access your travel dashboard."
      isSignup={false}
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {error && (
          <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-sm flex items-center">
            {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email address</label>
          <input 
            type="email" 
            required 
            placeholder="sajid@example.com"
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-semibold text-gray-700">Password</label>
            
            {/* USING <Link> INSTEAD OF <a> */}
            <Link 
              to="/forgot-password" 
              className="text-sm font-semibold text-blue-600 hover:text-purple-600 transition-colors"
            >
              Forgot password?
            </Link>

          </div>
          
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
          className="w-full py-4 px-4 bg-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 disabled:opacity-70 flex justify-center items-center mt-2"
        >
          {loading ? "Authenticating..." : "Sign In"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;