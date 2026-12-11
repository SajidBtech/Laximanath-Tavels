import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import WhatsAppButton from "../components/WhatsAppButton"; 

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State for Cancellation
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState("");

  const { logout } = useAuth();
  const nav = useNavigate();

  const fetchBookings = () => {
    api.get("/bookings/my-bookings")
      .then(res => setBookings(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleLogout = () => { logout(); nav("/login"); };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    setCancelling(true);
    setMessage("");

    try {
      await api.put(`/bookings/${selectedBooking.id}/cancel`);
      
      // Update the UI instantly
      setBookings(bookings.map(b => 
        b.id === selectedBooking.id ? { ...b, status: 'cancelled' } : b
      ));
      
      setMessage("Booking cancelled successfully.");
      setTimeout(() => setMessage(""), 4000);
      setSelectedBooking(null); // Close modal
    } catch (err) {
      setMessage(err.response?.data?.message || "Failed to cancel booking.");
      setSelectedBooking(null);
    } finally {
      setCancelling(false);
    }
  };

  // NEW: Handle PDF Download
  const handleDownloadTicket = async (bookingId) => {
    try {
      const response = await api.get(`/bookings/${bookingId}/download`, {
        responseType: 'blob', // Important for downloading files
      });

      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Laxminath-Ticket-${bookingId}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download ticket", err);
      alert("Failed to download ticket. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-12">
      
      {/* NAVBAR */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/dashboard" className="flex items-center gap-3">
              <img src="/logo.png" alt="Logo" className="h-10 w-auto object-contain" />
              <span className="font-bold text-blue-900 text-xl tracking-tight hidden sm:block">Laxminath</span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link to="/saved-trips" className="text-sm font-semibold text-red-500 hover:text-red-700 transition-colors bg-red-50 px-4 py-2 rounded-lg">Saved Trips</Link>
              <Link to="/dashboard" className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 px-4 py-2 rounded-lg hidden sm:block">Explore Packages</Link>
              <button onClick={handleLogout} className="text-sm font-semibold text-white bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition-colors">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">My Trips</h1>
          <p className="text-gray-500 mt-2 text-lg">Manage your upcoming adventures.</p>
        </div>

        {message && (
          <div className={`p-4 mb-6 rounded-xl text-sm font-medium ${message.includes("success") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
            {message}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div></div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No bookings yet</h2>
            <p className="text-gray-500 mb-6">Time to plan your next adventure!</p>
            <Link to="/dashboard" className="inline-block px-6 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors">Explore Packages</Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map(b => (
              <div key={b.id} className={`bg-white rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row items-center gap-6 shadow-sm border ${b.status === 'cancelled' ? 'border-red-100 opacity-75' : 'border-gray-100'} transition-shadow`}>
                
                <img 
                  src={b.image_url} 
                  alt={b.title} 
                  className={`w-full sm:w-56 h-40 object-cover rounded-xl ${b.status === 'cancelled' ? 'grayscale' : ''}`} 
                />
                
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                      b.status === 'confirmed' ? 'text-green-700 bg-green-100' : 
                      b.status === 'cancelled' ? 'text-red-700 bg-red-100' : 
                      'text-yellow-700 bg-yellow-100'
                    }`}>
                      {b.status}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">Booking ID: #{b.id}</span>
                  </div>
                  
                  <h3 className="text-xl sm:text-2xl font-bold text-gray-900">{b.title}</h3>
                  <p className="text-blue-600 font-semibold text-sm flex items-center gap-1 mt-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
                    {b.destination}
                  </p>
                  
                  <div className="flex flex-wrap gap-4 text-sm font-medium text-gray-600 mt-4 bg-gray-50 p-3 rounded-lg">
                    <p className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      {new Date(b.travel_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="flex items-center gap-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                      {b.guests} Guests
                    </p>
                  </div>
                </div>
                
                <div className="text-right w-full sm:w-auto mt-4 sm:mt-0 pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-gray-100 sm:pl-6 flex flex-col items-end justify-center">
                  <p className="text-sm text-gray-500 font-medium mb-1">Total Paid</p>
                  <p className="text-3xl font-extrabold text-gray-900 mb-3">${b.total_price}</p>
                  
                  {/* ACTIONS */}
                  {b.status === 'confirmed' && (
                    <div className="flex flex-col gap-2 w-full sm:w-auto">
                      <button 
                        onClick={() => handleDownloadTicket(b.id)}
                        className="flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg transition-colors w-full"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        Download Ticket
                      </button>

                      {b.free_cancellation === 1 && (
                        <button 
                          onClick={() => setSelectedBooking(b)}
                          className="text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition-colors w-full"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CONFIRMATION MODAL */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.999L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Cancel Trip?</h3>
            <p className="text-gray-500 mb-6">
              Are you sure you want to cancel your booking to <strong className="text-gray-800">{selectedBooking.title}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => setSelectedBooking(null)} 
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors"
                disabled={cancelling}
              >
                No, Keep it
              </button>
              <button 
                onClick={handleCancelBooking}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      <WhatsAppButton phoneNumber="919876543210" />
    </div>
  );
};

export default MyBookings;