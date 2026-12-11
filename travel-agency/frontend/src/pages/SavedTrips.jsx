import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import WhatsAppButton from "../components/WhatsAppButton"; // <-- IMPORTED

const SavedTrips = () => {
  const nav = useNavigate();
  const { user, logout } = useAuth();
  const [savedPackages, setSavedPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedTrips = async () => {
    try {
      const { data } = await api.get("/wishlist/saved");
      setSavedPackages(data);
    } catch (err) {
      console.error("Failed to load saved trips", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedTrips();
  }, []);

  const handleLogout = () => { logout(); nav("/login"); };

  const removeFromWishlist = async (id) => {
    try {
      await api.post(`/wishlist/${id}`);
      // Remove from UI immediately
      setSavedPackages(savedPackages.filter(pkg => pkg.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      
      {/* NAVBAR */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/dashboard" className="flex items-center gap-3">
              <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain" />
              <span className="font-bold text-blue-900 text-xl tracking-tight hidden sm:block">Laxminath</span>
            </Link>
            
            <div className="flex items-center gap-6">
              <Link to="/dashboard" className="text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors hidden sm:block">Explore Packages</Link>
              <Link to="/my-bookings" className="text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors hidden sm:block">My Trips</Link>
              <button onClick={handleLogout} className="text-sm font-semibold text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <svg className="w-8 h-8 text-red-500 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            Saved Trips
          </h1>
          <p className="text-gray-500 mt-2 text-lg">Your dream destinations, ready when you are.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>
        ) : savedPackages.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No saved trips yet</h3>
            <p className="text-gray-500 mb-6">Tap the heart icon on any package to save it here.</p>
            <Link to="/dashboard" className="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors">Explore Packages</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {savedPackages.map((pkg) => (
              <div key={pkg.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 group flex flex-col relative">
                
                {/* Remove Button */}
                <button 
                  onClick={() => removeFromWishlist(pkg.id)}
                  className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-sm hover:scale-110 transition-transform"
                >
                  <svg className="w-5 h-5 text-red-500 fill-current" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                </button>

                {/* Image Container - Now Clickable */}
                <Link to={`/package/${pkg.id}`} className="relative h-64 overflow-hidden block">
                  <img src={pkg.image_url} alt={pkg.destination} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-gray-800 flex items-center gap-1 shadow-sm">
                    <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                    {pkg.rating}
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white">{pkg.category}</div>
                </Link>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-600 mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                    {pkg.destination}
                  </div>
                  
                  {/* Title - Now Clickable */}
                  <Link to={`/package/${pkg.id}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 hover:text-blue-600 transition-colors">{pkg.title}</h3>
                  </Link>
                  
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">{pkg.description}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-6 bg-gray-50 p-2 rounded-lg">
                    <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> {pkg.duration_days} Days</span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <div className="text-xs text-gray-400 font-medium mb-1">
                        {pkg.price_per_person === 1 ? "Per Person" : "Total for 2 Adults"}
                      </div>
                      <div className="text-2xl font-extrabold text-gray-900">${pkg.price}</div>
                    </div>
                    <button 
                      onClick={() => nav(`/book/${pkg.id}`, { state: { pkg } })}
                      className="bg-gray-900 hover:bg-blue-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </main>

      {/* WHATSAPP BUTTON */}
      <WhatsAppButton phoneNumber="919175078637" />
      
    </div>
  );
};

export default SavedTrips;