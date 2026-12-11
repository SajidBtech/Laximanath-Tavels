import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

const Signup = () => {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    terms_accepted: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(form);
      nav("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.join(", ") || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout 
      title="Create an account" 
      subtitle="Start your journey with Laxminath Tours & Travels today."
      isSignup={true}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {error && (
          <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-md text-sm">
            {error}
          </div>
        )}
        
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
          <input 
            name="full_name" 
            type="text" 
            required 
            placeholder="Sajid Khan"
            value={form.full_name} 
            onChange={onChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
            <input 
              name="email" 
              type="email" 
              required 
              placeholder="sajid@gmail.com"
              value={form.email} 
              onChange={onChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
            <input 
              name="phone" 
              type="tel" 
              required 
              placeholder="+91 98765 43210"
              value={form.phone} 
              onChange={onChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
          <input 
            name="password" 
            type="password" 
            required 
            placeholder="Create a strong password"
            value={form.password} 
            onChange={onChange}
            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all bg-gray-50 focus:bg-white text-gray-900" 
          />
        </div>

        <div className="flex items-start pt-2">
          <div className="flex items-center h-5">
            <input 
              type="checkbox" 
              name="terms_accepted" 
              checked={form.terms_accepted} 
              onChange={onChange}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 cursor-pointer" 
              required 
            />
          </div>
          <label className="ml-3 text-sm text-gray-600 cursor-pointer">
            I agree to the <a href="#" className="font-semibold text-blue-600 hover:underline">Terms of Service</a> and <a href="#" className="font-semibold text-blue-600 hover:underline">Privacy Policy</a>.
          </label>
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full py-4 px-4 mt-2 bg-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg shadow-blue-500/30 disabled:opacity-70 flex justify-center items-center"
        >
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Signup;