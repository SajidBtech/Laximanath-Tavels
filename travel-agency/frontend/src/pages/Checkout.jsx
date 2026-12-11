import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";

const Checkout = () => {
  const location = useLocation();
  const nav = useNavigate();
  const { pkg, travelDate, guests, totalPrice } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [cardData, setCardData] = useState({ name: "", number: "", expiry: "", cvv: "" });

  if (!pkg) return nav("/dashboard");

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Mock payment delay
    setTimeout(async () => {
      try {
        await api.post("/bookings", {
          package_id: pkg.id,
          travel_date: travelDate,
          guests: guests,
          total_price: totalPrice
        });
        
        // Navigate to success page
        nav("/booking-success", { state: { pkg, travelDate, guests, totalPrice } });
      } catch (err) {
        console.error(err);
        alert("Payment failed. Try again.");
        setLoading(false);
      }
    }, 1500); // 1.5 second fake loading
  };

  return (
    <div className="min-h-screen bg-slate-100 py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="bg-blue-900 p-6 text-white text-center">
          <h2 className="text-2xl font-bold">Secure Checkout</h2>
          <p className="text-blue-200 mt-1">Total: ${totalPrice}</p>
        </div>
        
        <form onSubmit={handlePayment} className="p-8 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Cardholder Name</label>
            <input type="text" required placeholder="John Doe" onChange={e => setCardData({...cardData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Card Number</label>
            <input type="text" required placeholder="0000 0000 0000 0000" maxLength="19" onChange={e => setCardData({...cardData, number: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry</label>
              <input type="text" required placeholder="MM/YY" maxLength="5" onChange={e => setCardData({...cardData, expiry: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">CVV</label>
              <input type="text" required placeholder="123" maxLength="3" onChange={e => setCardData({...cardData, cvv: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none font-mono" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transition-colors mt-6 disabled:opacity-50">
            {loading ? "Processing..." : `Pay $${totalPrice}`}
          </button>
          <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            Payments are secure and encrypted.
          </p>
        </form>
      </div>
    </div>
  );
};

export default Checkout;