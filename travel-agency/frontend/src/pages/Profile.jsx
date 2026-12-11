import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

const Profile = () => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  
  const [form, setForm] = useState({
    date_of_birth: "",
    gender: "",
    nationality: "",
    address_line: "",
    city: "",
    state: "",
    country: "",
    postal_code: "",
    passport_number: "",
    passport_expiry: "",
    emergency_name: "",
    emergency_phone: ""
  });

  // Fetch existing profile data on load
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/auth/profile");
        if (data.profile) {
          // Format dates to YYYY-MM-DD for HTML date inputs
          const formattedProfile = { ...data.profile };
          if (formattedProfile.date_of_birth) formattedProfile.date_of_birth = formattedProfile.date_of_birth.split("T")[0];
          if (formattedProfile.passport_expiry) formattedProfile.passport_expiry = formattedProfile.passport_expiry.split("T")[0];
          
          setForm((prev) => ({ ...prev, ...formattedProfile }));
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      await api.put("/auth/profile", form);
      setMessage({ type: "success", text: "Profile updated successfully!" });
      window.scrollTo(0, 0); // Scroll to top to see the message
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => { logout(); nav("/login"); };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading profile...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/dashboard" className="flex items-center gap-3">
              <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain" />
              <span className="font-bold text-blue-900 text-xl tracking-tight hidden sm:block">Laxminath</span>
            </Link>
            <div className="flex items-center gap-6">
              <span className="text-sm font-medium text-gray-500 hidden sm:block">Hi, {user?.full_name}</span>
              <button onClick={handleLogout} className="text-sm font-semibold text-gray-500 hover:text-red-500 transition-colors bg-gray-100 hover:bg-red-50 px-4 py-2 rounded-lg">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-500 mt-1">Manage your personal information for bookings.</p>
          </div>
          <Link to="/dashboard" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
            &larr; Back to Dashboard
          </Link>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-medium border-l-4 ${message.type === 'success' ? 'bg-green-50 border-green-500 text-green-700' : 'bg-red-50 border-red-500 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          
          {/* Section: Personal Details */}
          <div className="p-8 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              Personal Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Date of Birth</label>
                <input type="date" name="date_of_birth" value={form.date_of_birth || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-gray-50 focus:bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
                <select name="gender" value={form.gender || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-gray-50 focus:bg-white">
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nationality</label>
                <input type="text" name="nationality" placeholder="e.g. Indian" value={form.nationality || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-gray-50 focus:bg-white" />
              </div>
            </div>
          </div>

          {/* Section: Address */}
          <div className="p-8 border-b border-gray-100 bg-slate-50/50">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
              Address
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Address Line</label>
                <input type="text" name="address_line" placeholder="House No, Street" value={form.address_line || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
                <input type="text" name="city" value={form.city || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">State</label>
                <input type="text" name="state" value={form.state || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Country</label>
                <input type="text" name="country" value={form.country || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Postal Code</label>
                <input type="text" name="postal_code" value={form.postal_code || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
            </div>
          </div>

          {/* Section: Passport & Travel */}
          <div className="p-8 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
              Passport Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Passport Number</label>
                <input type="text" name="passport_number" placeholder="e.g. Z1234567" value={form.passport_number || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-gray-50 focus:bg-white uppercase" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Passport Expiry Date</label>
                <input type="date" name="passport_expiry" value={form.passport_expiry || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-gray-50 focus:bg-white" />
              </div>
            </div>
          </div>

          {/* Section: Emergency Contact */}
          <div className="p-8 border-b border-gray-100 bg-slate-50/50">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
              Emergency Contact
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Name</label>
                <input type="text" name="emergency_name" placeholder="Full Name" value={form.emergency_name || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Contact Phone</label>
                <input type="tel" name="emergency_phone" placeholder="+91 98765 43210" value={form.emergency_phone || ""} onChange={onChange} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none bg-white" />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="p-8 bg-gray-50 flex justify-end gap-4 rounded-b-2xl">
            <Link to="/dashboard" className="px-6 py-3 rounded-xl font-semibold text-gray-600 hover:bg-gray-200 transition-colors">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="px-8 py-3 bg-blue-600 hover:bg-gradient-to-r hover:from-blue-600 hover:to-purple-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-500/30 disabled:opacity-70">
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default Profile;