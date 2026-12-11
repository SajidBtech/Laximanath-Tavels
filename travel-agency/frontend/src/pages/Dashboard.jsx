import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import heroImage from "../assets/hero.png"; 
import WhatsAppButton from "../components/WhatsAppButton";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  
  const [packages, setPackages] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for filtering & sorting
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("Recommended");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pkgRes, wishRes] = await Promise.all([
          api.get("/packages"),
          api.get("/wishlist")
        ]);
        setPackages(pkgRes.data);
        setWishlist(wishRes.data);
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => { logout(); nav("/login"); };

  const toggleWishlist = async (packageId) => {
    try {
      const { data } = await api.post(`/wishlist/${packageId}`);
      if (data.saved) {
        setWishlist([...wishlist, packageId]);
      } else {
        setWishlist(wishlist.filter(id => id !== packageId));
      }
    } catch (err) {
      console.error("Error toggling wishlist", err);
    }
  };

  // Helper to format price in INR
  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-IN');
  };

  // --- FILTERING & SORTING LOGIC ---
  const getFilteredAndSortedPackages = () => {
    let result = [...packages];

    if (activeCategory !== "All") {
      result = result.filter(pkg => pkg.category === activeCategory);
    }

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(pkg => 
        pkg.title.toLowerCase().includes(query) || 
        pkg.destination.toLowerCase().includes(query)
      );
    }

    switch (sortBy) {
      case "Price: Low to High":
        result.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case "Highest Rated":
        result.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
        break;
      case "Shortest Duration":
        result.sort((a, b) => parseInt(a.duration_days) - parseInt(b.duration_days));
        break;
      default: // Recommended
        break;
    }

    return result;
  };

  const displayedPackages = getFilteredAndSortedPackages();

  return (
    <div className="min-h-screen bg-slate-50 font-sans relative">
      
      {/* NAVBAR */}
      <nav className="absolute top-0 w-full z-50 bg-gradient-to-b from-black/60 to-transparent">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="bg-white p-1.5 rounded-lg shadow-md">
                <img src="/logo.png" alt="Logo" className="h-8 w-auto object-contain" />
              </div>
              <span className="font-bold text-white text-xl tracking-tight hidden sm:block drop-shadow-md">Laxminath</span>
            </div>
            
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* Saved Trips Link with Badge */}
              <Link to="/saved-trips" className="relative flex items-center gap-2 text-sm font-semibold text-white hover:text-red-200 transition-colors bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg border border-white/30">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
                <span className="hidden sm:block">Saved</span>
                {wishlist.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md border border-white">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <Link to="/my-bookings" className="flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-200 transition-colors bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg border border-white/30">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
                <span className="hidden sm:block">My Bookings</span>
              </Link>

              <Link to="/profile" className="flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-200 transition-colors bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg border border-white/30">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                <span className="hidden sm:block">Profile</span>
              </Link>

              <button onClick={handleLogout} className="text-sm font-semibold text-white bg-white/20 hover:bg-red-500/80 backdrop-blur-md border border-white/30 px-4 py-2 rounded-lg transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div className="relative h-[600px] flex items-center justify-center">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Travel" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        <div className="relative z-10 w-full max-w-4xl px-4 text-center mt-16">
          <h1 className="text-5xl sm:text-6xl font-extrabold text-white mb-6 drop-shadow-lg tracking-tight">
            Discover Your Next Adventure
          </h1>
          <p className="text-xl text-gray-100 mb-10 font-light drop-shadow-md">
            Welcome back, {user?.full_name?.split(' ')[0]}. Where to next?
          </p>
          
          {/* Search Box */}
          <div className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-2 max-w-3xl mx-auto flex flex-col sm:flex-row items-center gap-2 border border-white/50">
            <div className="flex-1 w-full flex items-center px-4 bg-gray-100/50 rounded-xl relative">
              <svg className="w-6 h-6 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              <input 
                type="text" 
                placeholder="Search destinations, hotels, packages..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full py-4 bg-transparent outline-none text-gray-800 placeholder-gray-500 font-medium pr-10"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-full p-1 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* PACKAGES GRID SECTION */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* HEADER CONTROLS */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Explore Packages</h2>
              <p className="text-gray-500 mt-2 text-lg">Find the perfect trip tailored to your preferences.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">Sort by:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-gray-200 text-gray-800 text-sm font-medium rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none shadow-sm cursor-pointer"
              >
                <option value="Recommended">Recommended</option>
                <option value="Price: Low to High">Price: Low to High</option>
                <option value="Highest Rated">Highest Rated</option>
                <option value="Shortest Duration">Shortest Duration</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-2">
            {["All", "Package", "Hotel", "Flight"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
                  activeCategory === cat 
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/30" 
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:border-gray-300"
                }`}
              >
                {cat === "All" ? "All Listings" : `${cat}s`}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>
        ) : displayedPackages.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No results found</h3>
            <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
            <button onClick={() => { setSearchQuery(""); setActiveCategory("All"); }} className="mt-4 text-blue-600 font-semibold hover:underline">Clear all filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedPackages.map((pkg) => {
              const isSaved = wishlist.includes(pkg.id);
              return (
              <div key={pkg.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 group flex flex-col relative">
                
                <button 
                  onClick={() => toggleWishlist(pkg.id)}
                  className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-sm hover:scale-110 transition-transform"
                >
                  <svg className={`w-5 h-5 ${isSaved ? 'text-red-500 fill-current' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                  </svg>
                </button>

                <Link to={`/package/${pkg.id}`} className="relative h-64 overflow-hidden block">
                  <img src={pkg.image_url} alt={pkg.destination} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold text-gray-800 flex items-center gap-1 shadow-sm">
                    <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                    {pkg.rating}
                  </div>
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-white">{pkg.category}</div>
                  {pkg.original_price && (
                    <div className="absolute bottom-4 right-4 bg-red-500 px-3 py-1 rounded-full text-xs font-bold text-white shadow-md">Limited Slots</div>
                  )}
                </Link>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-sm font-semibold text-blue-600 mb-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                    {pkg.destination}
                  </div>
                  
                  <Link to={`/package/${pkg.id}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1 hover:text-blue-600 transition-colors">{pkg.title}</h3>
                  </Link>
                  
                  <p className="text-gray-500 text-sm mb-4 line-clamp-2 flex-1">{pkg.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {pkg.flight_included === 1 && <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2 py-1 rounded-md flex items-center gap-1"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg> Flights</span>}
                    {pkg.breakfast_included === 1 && <span className="text-xs font-medium bg-orange-50 text-orange-700 px-2 py-1 rounded-md flex items-center gap-1"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm13.5-9l1.96 2.5H17V9.5h2.5zm-1.5 9c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg> Breakfast</span>}
                    {pkg.free_cancellation === 1 && <span className="text-xs font-medium bg-green-50 text-green-700 px-2 py-1 rounded-md flex items-center gap-1"><svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg> Free Cancel</span>}
                  </div>

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-6 bg-gray-50 p-2 rounded-lg">
                    <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> {pkg.duration_days} Days</span>
                    <span className="flex items-center gap-1"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg> 2 Adults</span>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <div className="text-xs text-gray-400 font-medium mb-1">
                        {pkg.price_per_person === 1 ? "Per Person" : "Total for 2 Adults"}
                      </div>
                      <div className="flex items-center gap-2">
                        {/* UPDATED TO INR FORMAT */}
                        <span className="text-2xl font-extrabold text-gray-900">₹{formatPrice(pkg.price)}</span>
                        {pkg.original_price && <span className="text-sm text-gray-400 line-through">₹{formatPrice(pkg.original_price)}</span>}
                      </div>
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
            )})}
          </div>
        )}
      </main>

      {/* WHATSAPP FLOATING BUTTON */}
      <WhatsAppButton phoneNumber="919175078637" message="Hi Laxminath Travels! I'm looking at your packages and need some help." />

    </div>
  );
};

export default Dashboard;