import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]); 
  const [reviews, setReviews] = useState([]); // <-- NEW STATE
  
  const [formData, setFormData] = useState({
    title: "", destination: "", description: "", price: "", duration_days: "", category: "Package", rating: "4.5",
    original_price: "", price_per_person: "true", flight_included: "false", breakfast_included: "false", free_cancellation: "false",
    inclusions: "", exclusions: ""
  });
  
  const [itinerary, setItinerary] = useState([{ day: 1, title: "", description: "" }]);
  const [mainImage, setMainImage] = useState(null);
  const [galleryImages, setGalleryImages] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchData = async () => {
    try {
      const [pkgRes, bookRes, revRes] = await Promise.all([
        api.get("/packages"),
        api.get("/bookings/all"),
        api.get("/reviews/all") // <-- FETCH REVIEWS
      ]);
      setPackages(pkgRes.data);
      setBookings(bookRes.data);
      setReviews(revRes.data); // <-- SET REVIEWS
    } catch (err) { 
      console.error(err); 
    }
  };

  useEffect(() => { fetchData(); }, []);

  // --- Analytics Calculations ---
  const totalBookings = bookings.length;
  const cancelledBookings = bookings.filter(b => b.status === 'cancelled').length;
  const totalRevenue = bookings
    .filter(b => b.status === 'confirmed')
    .reduce((sum, b) => sum + parseFloat(b.total_price), 0);

  // --- Itinerary Handlers ---
  const handleItineraryChange = (index, field, value) => {
    const newItinerary = [...itinerary];
    newItinerary[index][field] = value;
    setItinerary(newItinerary);
  };

  const addItineraryDay = () => {
    setItinerary([...itinerary, { day: itinerary.length + 1, title: "", description: "" }]);
  };

  const removeItineraryDay = (index) => {
    const newItinerary = itinerary.filter((_, i) => i !== index);
    newItinerary.forEach((item, i) => item.day = i + 1);
    setItinerary(newItinerary);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const data = new FormData();
    Object.keys(formData).forEach(key => data.append(key, formData[key]));
    data.append("itinerary", JSON.stringify(itinerary));

    if (mainImage) data.append("mainImage", mainImage);
    if (galleryImages) {
      Array.from(galleryImages).forEach(file => data.append("galleryImages", file));
    }

    try {
      await api.post("/packages", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMessage("Package created successfully!");
      
      setFormData({ 
        title: "", destination: "", description: "", price: "", duration_days: "", category: "Package", rating: "4.5",
        original_price: "", price_per_person: "true", flight_included: "false", breakfast_included: "false", free_cancellation: "false",
        inclusions: "", exclusions: ""
      });
      setItinerary([{ day: 1, title: "", description: "" }]);
      setMainImage(null);
      setGalleryImages([]);
      
      fetchData(); 
    } catch (err) {
      setMessage("Failed to create package.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this package? This cannot be undone.")) return;
    try {
      await api.delete(`/packages/${id}`);
      setPackages(packages.filter((pkg) => pkg.id !== id));
    } catch (err) {
      alert("Failed to delete package.");
    }
  };

  // --- NEW: Delete Review Handler ---
  const handleDeleteReview = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await api.delete(`/reviews/${id}`);
      setReviews(reviews.filter(r => r.id !== id));
    } catch (err) { 
      alert("Failed to delete review."); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      
      {/* SIDEBAR */}
      <aside className="w-64 bg-blue-900 text-white flex flex-col">
        <div className="h-20 flex items-center px-6 border-b border-blue-800">
          <img src="/logo.png" alt="Logo" className="h-10 bg-white p-1 rounded-lg mr-3" />
          <span className="font-bold text-xl">Admin</span>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin" className="block px-4 py-3 bg-blue-800 rounded-lg font-semibold">Dashboard</Link>
          <a href="#packages" className="block px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-200 hover:text-white transition-colors">Manage Packages</a>
          <a href="#bookings" className="block px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-200 hover:text-white transition-colors">Recent Bookings</a>
          <a href="#reviews" className="block px-4 py-3 hover:bg-blue-800 rounded-lg text-blue-200 hover:text-white transition-colors">Manage Reviews</a> {/* NEW LINK */}
        </nav>
        <div className="p-4 border-t border-blue-800">
          <button onClick={() => { logout(); nav("/login"); }} className="w-full text-left px-4 py-3 text-red-300 hover:bg-red-900/50 rounded-lg transition-colors font-semibold">
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Company Management</h1>
            <p className="text-gray-500">Welcome back, {user?.full_name}</p>
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-14 h-14 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Revenue</p>
              <p className="text-3xl font-extrabold text-gray-900">${totalRevenue.toFixed(2)}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Bookings</p>
              <p className="text-3xl font-extrabold text-gray-900">{totalBookings}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Cancellations</p>
              <p className="text-3xl font-extrabold text-gray-900">{cancelledBookings}</p>
            </div>
          </div>
        </div>

        {/* CREATE PACKAGE FORM */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
            Create New Package
          </h2>
          
          {message && <div className={`p-4 mb-4 rounded-lg text-sm font-medium ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>{message}</div>}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Package Title</label>
                <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Destination (Country)</label>
                <input type="text" required value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                <textarea required rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Price ($)</label>
                <input type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (Days)</label>
                <input type="number" required value={formData.duration_days} onChange={e => setFormData({...formData, duration_days: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Original Price ($) - Optional</label>
                <input type="number" value={formData.original_price} onChange={e => setFormData({...formData, original_price: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" placeholder="e.g. 3000" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Price Basis</label>
                <select value={formData.price_per_person} onChange={e => setFormData({...formData, price_per_person: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="true">Per Person</option>
                  <option value="false">Total (for 2 Adults)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Category</label>
                <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none">
                  <option value="Package">Package</option>
                  <option value="Hotel">Hotel</option>
                  <option value="Flight">Flight</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-6 p-4 bg-gray-50 rounded-xl">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input type="checkbox" checked={formData.flight_included === "true"} onChange={e => setFormData({...formData, flight_included: e.target.checked ? "true" : "false"})} className="w-5 h-5 text-blue-600 rounded" />
                Flights Included
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input type="checkbox" checked={formData.breakfast_included === "true"} onChange={e => setFormData({...formData, breakfast_included: e.target.checked ? "true" : "false"})} className="w-5 h-5 text-blue-600 rounded" />
                Breakfast Included
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-medium text-gray-700">
                <input type="checkbox" checked={formData.free_cancellation === "true"} onChange={e => setFormData({...formData, free_cancellation: e.target.checked ? "true" : "false"})} className="w-5 h-5 text-blue-600 rounded" />
                Free Cancellation
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-green-700 mb-2">Detailed Inclusions (One per line)</label>
                <textarea rows="4" value={formData.inclusions} onChange={e => setFormData({...formData, inclusions: e.target.value})} placeholder="Breakfast included&#10;Airport pickup&#10;3-star hotel stay" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-green-500 outline-none text-sm"></textarea>
              </div>
              <div>
                <label className="block text-sm font-semibold text-red-700 mb-2">Detailed Exclusions (One per line)</label>
                <textarea rows="4" value={formData.exclusions} onChange={e => setFormData({...formData, exclusions: e.target.value})} placeholder="Lunch and Dinner&#10;Personal expenses&#10;Flight tickets" className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-500 outline-none text-sm"></textarea>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl space-y-4">
              <h3 className="font-bold text-gray-800 border-b pb-2">Images</h3>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Main Cover Image (1 image)</label>
                <input type="file" accept="image/*" onChange={(e) => setMainImage(e.target.files[0])} className="w-full px-4 py-2 rounded-xl border border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Gallery Images (Select up to 5)</label>
                <input type="file" accept="image/*" multiple onChange={(e) => setGalleryImages(e.target.files)} className="w-full px-4 py-2 rounded-xl border border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
            </div>

            <div className="p-6 bg-gray-50 rounded-xl space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <h3 className="font-bold text-gray-800">Day-by-Day Itinerary</h3>
                <button type="button" onClick={addItineraryDay} className="text-sm font-bold text-blue-600 hover:underline bg-blue-50 px-3 py-1 rounded-lg">+ Add Day</button>
              </div>
              
              {itinerary.map((day, index) => (
                <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 relative shadow-sm">
                  <button type="button" onClick={() => removeItineraryDay(index)} className="absolute top-2 right-2 text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors">✕</button>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex items-center gap-3 w-[95%]">
                      <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded shrink-0">Day {day.day}</span>
                      <input type="text" required placeholder="Title (e.g., Arrival in Jaipur)" value={day.title} onChange={e => handleItineraryChange(index, 'title', e.target.value)} className="flex-1 px-3 py-2 rounded-md border border-gray-300 outline-none text-sm focus:border-blue-500" />
                    </div>
                    <textarea required placeholder="Detailed description of the day..." value={day.description} onChange={e => handleItineraryChange(index, 'description', e.target.value)} rows="2" className="w-full px-3 py-2 rounded-md border border-gray-300 outline-none text-sm focus:border-blue-500"></textarea>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-4">
              <button type="submit" disabled={loading} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors shadow-lg">
                {loading ? "Publishing..." : "Publish Package"}
              </button>
            </div>
          </form>
        </div>

        {/* LIST OF PACKAGES */}
        <div id="packages" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Manage Packages</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4 rounded-tl-lg">Image</th>
                  <th className="p-4">Title</th>
                  <th className="p-4">Destination</th>
                  <th className="p-4">Price</th>
                  <th className="p-4 rounded-tr-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {packages.map(pkg => (
                  <tr key={pkg.id} className="hover:bg-gray-50 transition-colors">
                    <td className="p-4"><img src={pkg.image_url} className="w-16 h-12 object-cover rounded-md" /></td>
                    <td className="p-4 font-semibold text-gray-800">{pkg.title}</td>
                    <td className="p-4 text-gray-600">{pkg.destination}</td>
                    <td className="p-4 font-bold text-gray-900">${pkg.price}</td>
                    <td className="p-4">
                      <button 
                        onClick={() => handleDelete(pkg.id)} 
                        className="text-red-500 font-semibold text-sm hover:underline hover:text-red-700 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* LIST OF BOOKINGS */}
        <div id="bookings" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Bookings</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4 rounded-tl-lg">Customer</th>
                  <th className="p-4">Package</th>
                  <th className="p-4">Travel Date</th>
                  <th className="p-4">Guests</th>
                  <th className="p-4">Revenue</th>
                  <th className="p-4 rounded-tr-lg">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map(b => (
                  <tr key={b.id} className={`hover:bg-gray-50 transition-colors ${b.status === 'cancelled' ? 'bg-red-50/50' : ''}`}>
                    <td className="p-4">
                      <p className="font-semibold text-gray-800">{b.full_name}</p>
                      <p className="text-xs text-gray-500">{b.email}</p>
                    </td>
                    <td className="p-4 text-gray-600">{b.package_title}</td>
                    <td className="p-4 text-gray-600">{new Date(b.travel_date).toLocaleDateString()}</td>
                    <td className="p-4 text-gray-600">{b.guests}</td>
                    <td className={`p-4 font-bold ${b.status === 'cancelled' ? 'text-gray-400 line-through' : 'text-green-600'}`}>
                      ${b.total_price}
                    </td>
                    <td className="p-4">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                        b.status === 'confirmed' ? 'text-green-700 bg-green-100' : 
                        b.status === 'cancelled' ? 'text-red-700 bg-red-100' : 
                        'text-yellow-700 bg-yellow-100'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      No bookings yet. 
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* NEW: MANAGE REVIEWS */}
        <div id="reviews" className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Manage Reviews</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4 rounded-tl-lg">Customer</th>
                  <th className="p-4">Package</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Comment</th>
                  <th className="p-4 rounded-tr-lg">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reviews.map(r => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="p-4 font-semibold text-gray-800">{r.full_name}</td>
                    <td className="p-4 text-gray-600">{r.package_title}</td>
                    <td className="p-4 font-bold text-yellow-600">{r.rating} ★</td>
                    <td className="p-4 text-sm text-gray-600 max-w-xs truncate">{r.comment}</td>
                    <td className="p-4">
                      <button onClick={() => handleDeleteReview(r.id)} className="text-red-500 font-semibold text-sm hover:underline">Delete</button>
                    </td>
                  </tr>
                ))}
                {reviews.length === 0 && (
                  <tr><td colSpan="5" className="p-4 text-center text-gray-500">No reviews yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;