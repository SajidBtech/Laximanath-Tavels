import { useLocation, Link } from "react-router-dom";

const BookingSuccess = () => {
  const location = useLocation();
  const { pkg, travelDate, guests, totalPrice } = location.state || {};

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden text-center p-8 border border-gray-100">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Booking Confirmed!</h2>
        <p className="text-gray-500 mb-8">Your trip to {pkg?.destination} is locked in. Pack your bags!</p>
        
        <div className="bg-gray-50 rounded-2xl p-6 text-left mb-8">
          <h3 className="font-bold text-gray-900 mb-4 border-b pb-2">Receipt</h3>
          <div className="space-y-3 text-sm text-gray-600">
            <p><strong className="text-gray-900">Package:</strong> {pkg?.title}</p>
            <p><strong className="text-gray-900">Date:</strong> {travelDate}</p>
            <p><strong className="text-gray-900">Guests:</strong> {guests} Persons</p>
            <p><strong className="text-gray-900">Total Paid:</strong> ${totalPrice}</p>
          </div>
        </div>

        <Link to="/my-bookings" className="block w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors mb-3">
          View My Bookings
        </Link>
        <Link to="/dashboard" className="block w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors">
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default BookingSuccess;