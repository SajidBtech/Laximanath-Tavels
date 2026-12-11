import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BookingDetails = () => {
  const location = useLocation();
  const nav = useNavigate();
  const { user } = useAuth();
  
  // Package data passed from Dashboard
  const pkg = location.state?.pkg;

  const [travelDate, setTravelDate] = useState("");
  const [guests, setGuests] = useState(2);

  // If someone types the URL directly without selecting a package
  if (!pkg) return <div className="text-center py-20"><h2 className="text-2xl font-bold text-gray-800">No package selected.</h2><Link to="/dashboard" className="text-blue-600 font-bold mt-4 block">Go back to Dashboard</Link></div>;

  // Price Calculation
  const basePrice = parseFloat(pkg.price);
  const pricePerUnit = pkg.price_per_person === 1 ? basePrice : basePrice / 2;
  const subtotal = pricePerUnit * guests;
  const taxes = subtotal * 0.10; // 10% tax
  const total = subtotal + taxes;

  const handleContinue = (e) => {
    e.preventDefault();
    if (!travelDate) return alert("Please select a travel date");
    
    // Pass the booking details to the payment page
    nav("/checkout", { 
      state: { 
        pkg, 
        travelDate, 
        guests, 
        totalPrice: total.toFixed(2) 
      } 
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <Link to="/dashboard" className="text-blue-600 font-semibold mb-6 inline-block hover:underline">&larr; Back to Packages</Link>
        
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden flex flex-col md:flex-row">
          
          {/* Left Side: Package Info */}
          <div className="md:w-1/2 p-8 border-r border-gray-100">
            <img src={pkg.image_url} alt={pkg.title} className="w-full h-64 object-cover rounded-2xl mb-6" />
            <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{pkg.title}</h1>
            <p className="text-blue-600 font-semibold mb-4 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>
              {pkg.destination}
            </p>
            <p className="text-gray-500 mb-6">{pkg.description}</p>
            
            <div className="bg-gray-50 p-4 rounded-xl flex items-center gap-4 text-sm font-medium text-gray-700">
              <span>{pkg.duration_days} Days</span>
              <span>•</span>
              <span>{pkg.category}</span>
            </div>
          </div>

          {/* Right Side: Booking Form */}
          <div className="md:w-1/2 p-8 bg-gray-50/50">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Booking Details</h2>
            
            <form onSubmit={handleContinue} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Travel Date</label>
                <input 
                  type="date" 
                  required 
                  min={new Date().toISOString().split("T")[0]} // Prevent past dates
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white" 
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Guests</label>
                <div className="flex items-center gap-4">
                  <button type="button" onClick={() => setGuests(Math.max(1, guests - 1))} className="w-12 h-12 rounded-xl bg-white border border-gray-300 text-xl font-bold hover:bg-gray-100">-</button>
                  <span className="text-xl font-bold w-8 text-center">{guests}</span>
                  <button type="button" onClick={() => setGuests(guests + 1)} className="w-12 h-12 rounded-xl bg-white border border-gray-300 text-xl font-bold hover:bg-gray-100">+</button>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm mt-8">
                <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Price Breakdown</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>₹{Number(pricePerUnit).toLocaleString('en-IN')} x {guests} guests</span>
                    <span>₹{Number(subtotal).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & Fees (10%)</span>
                    <span>₹{Number(taxes).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-lg text-gray-900 pt-4 border-t mt-2">
                    <span>Total</span>
                    <span>₹{Number(total).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-colors">
                Continue to Payment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;