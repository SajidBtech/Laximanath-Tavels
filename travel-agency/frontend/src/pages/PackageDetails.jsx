import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext"; 
import WhatsAppButton from "../components/WhatsAppButton";

const PackageDetails = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth(); 
  
  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]); 
  const [userBookings, setUserBookings] = useState([]); 
  const [loading, setLoading] = useState(true);

  // Review Form State
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pkgRes, revRes] = await Promise.all([
          api.get(`/packages/${id}`),
          api.get(`/reviews/package/${id}`) 
        ]);
        setPkg(pkgRes.data);
        setReviews(revRes.data);

        // If user is logged in, fetch their bookings to see if they can review
        if (user) {
          const bookRes = await api.get("/bookings/my-bookings");
          // Filter bookings for this specific package that are confirmed
          const eligible = bookRes.data.filter(b => 
            b.package_id === parseInt(id) && b.status === 'confirmed'
          );
          setUserBookings(eligible);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const submitReview = async (e, bookingId) => {
    e.preventDefault();
    setReviewMessage("");
    try {
      await api.post("/reviews", {
        package_id: parseInt(id),
        booking_id: bookingId,
        rating,
        comment
      });
      setReviewMessage("Review submitted successfully!");
      setComment("");
      
      // Refresh reviews to show the new one
      const revRes = await api.get(`/reviews/package/${id}`);
      setReviews(revRes.data);
      
      // Remove this booking from the eligible list so they can't review twice
      setUserBookings(userBookings.filter(b => b.id !== bookingId));

    } catch (err) {
      setReviewMessage(err.response?.data?.message || "Failed to submit review.");
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!pkg) return <div className="text-center py-20">Package not found.</div>;

  // Convert text area strings to arrays by splitting on new lines
  const inclusions = pkg.inclusions ? pkg.inclusions.split('\n').filter(i => i.trim() !== '') : [];
  const exclusions = pkg.exclusions ? pkg.exclusions.split('\n').filter(i => i.trim() !== '') : [];

  // Helper function for Indian Currency Format
  const formatINR = (num) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(num);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 font-sans relative">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Title */}
        <div className="mb-6">
          <Link to="/dashboard" className="text-sm font-semibold text-blue-600 hover:underline mb-2 inline-block">&larr; Back to Packages</Link>
          <h1 className="text-3xl font-extrabold text-gray-900">{pkg.title}</h1>
          <div className="flex items-center gap-4 mt-2">
            <p className="text-gray-600 font-medium">{pkg.duration_days} Days • {pkg.destination}</p>
            {/* Display Average Rating */}
            <div className="flex items-center gap-1 bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
              <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
              <span className="font-bold text-gray-800">{parseFloat(pkg.rating).toFixed(1)}</span>
              <span className="text-xs text-gray-500">({reviews.length} reviews)</span>
            </div>
          </div>
        </div>

        {/* Image Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-8 h-96">
          <div className="md:col-span-2 h-full rounded-l-2xl overflow-hidden">
            <img src={pkg.image_url} alt="Main" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
          </div>
          <div className="hidden md:grid grid-rows-2 gap-2 h-full rounded-r-2xl overflow-hidden">
            {pkg.gallery && pkg.gallery.length > 0 ? (
              <>
                <img src={pkg.gallery[0]} className="w-full h-full object-cover hover:opacity-90 transition-opacity" />
                {pkg.gallery[1] && <img src={pkg.gallery[1]} className="w-full h-full object-cover hover:opacity-90 transition-opacity" />}
              </>
            ) : (
              <div className="bg-gray-200 w-full h-full flex items-center justify-center">No extra images</div>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT COLUMN: Details */}
          <div className="flex-1 space-y-8">
            
            {/* Description */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4">About this trip</h2>
              <p className="text-gray-600 leading-relaxed">{pkg.description}</p>
            </div>

            {/* Itinerary */}
            {pkg.itinerary && pkg.itinerary.length > 0 && (
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                  Day-wise Itinerary
                </h2>
                <div className="space-y-6">
                  {pkg.itinerary.map((day, index) => (
                    <div key={index} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm">{day.day}</div>
                        {index !== pkg.itinerary.length - 1 && <div className="w-0.5 h-full bg-blue-100 my-1"></div>}
                      </div>
                      <div className="pb-4">
                        <h3 className="font-bold text-gray-900">{day.title}</h3>
                        <p className="text-gray-600 text-sm mt-1">{day.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 text-green-600">Inclusions</h3>
                <ul className="space-y-2">
                  {inclusions.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 text-red-600">Exclusions</h3>
                <ul className="space-y-2">
                  {exclusions.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* --- REVIEWS SECTION --- */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
              
              {/* Write a Review (Only if eligible) */}
              {userBookings.length > 0 && (
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
                  <h3 className="font-bold text-blue-900 mb-4">Write a Review</h3>
                  
                  {reviewMessage && <p className={`text-sm mb-4 ${reviewMessage.includes('success') ? 'text-green-600' : 'text-red-600'}`}>{reviewMessage}</p>}
                  
                  {userBookings.map(b => (
                    <form key={b.id} onSubmit={(e) => submitReview(e, b.id)} className="space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-700">Rating:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button type="button" key={star} onClick={() => setRating(star)}>
                            <svg className={`w-6 h-6 ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                          </button>
                        ))}
                      </div>
                      <textarea 
                        required rows="3" placeholder="Tell us about your experience..."
                        value={comment} onChange={e => setComment(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none"
                      ></textarea>
                      <button type="submit" className="px-6 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors">Submit Review</button>
                    </form>
                  ))}
                </div>
              )}

              {/* Display Reviews */}
              <div className="space-y-6">
                {reviews.length === 0 ? (
                  <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                ) : (
                  reviews.map(rev => (
                    <div key={rev.id} className="border-b border-gray-100 pb-4 last:border-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700">
                            {rev.full_name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{rev.full_name}</p>
                            <p className="text-xs text-gray-500">{new Date(rev.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg key={star} className={`w-4 h-4 ${star <= rev.rating ? 'text-yellow-500' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm mt-2">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Sticky Booking Card */}
          <div className="lg:w-96">
            <div className="bg-white p-6 rounded-2xl shadow-xl border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-2">Booking Details</h3>
              <p className="text-sm text-gray-500 mb-6">Select your preferences to continue.</p>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Price Basis</span>
                  <span className="font-semibold">{pkg.price_per_person === 1 ? "Per Person" : "Total (2 Adults)"}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Category</span>
                  <span className="font-semibold">{pkg.category}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500">Duration</span>
                  <span className="font-semibold">{pkg.duration_days} Days</span>
                </div>
              </div>

              <div className="border-t pt-4 mb-6">
                <div className="flex items-end gap-2">
                  {/* CHANGED TO INR */}
                  <span className="text-3xl font-extrabold text-gray-900">{formatINR(pkg.price)}</span>
                  {pkg.original_price && <span className="text-lg text-gray-400 line-through mb-1">{formatINR(pkg.original_price)}</span>}
                </div>
                <p className="text-xs text-gray-500 mt-1">+ taxes & fees</p>
              </div>

              <button 
                onClick={() => nav(`/book/${pkg.id}`, { state: { pkg } })}
                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-colors text-lg"
              >
                Book Now
              </button>
              
              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
                Safe & Secure Booking
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* WhatsApp Floating Button */}
      <WhatsAppButton 
        phoneNumber="919175078637" 
        message={`Hi Laxminath Travels! I am interested in the "${pkg.title}" package. Can you help me?`} 
      />
      
    </div>
  );
};

export default PackageDetails;