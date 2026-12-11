import React from 'react';
import { Link } from 'react-router-dom';

const AuthLayout = ({ children, title, subtitle, isSignup }) => {
  return (
    <div className="min-h-screen flex w-full bg-white font-sans">
      {/* LEFT SIDE: Branding & Visuals */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 items-center justify-center overflow-hidden">
        {/* Decorative Gradients (Using native colors so they definitely show) */}
        <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-600 rounded-full mix-blend-multiply filter blur-[120px] opacity-50"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full mix-blend-multiply filter blur-[100px] opacity-60"></div>
        <div className="absolute top-[20%] right-[20%] w-[300px] h-[300px] bg-fuchsia-600 rounded-full mix-blend-multiply filter blur-[80px] opacity-40"></div>

        {/* Content over the background */}
        <div className="relative z-10 flex flex-col items-center px-12 text-center">
          {/* Logo Box */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-3xl border border-white/20 shadow-2xl mb-8">
            <img 
              src="/logo.png" 
              alt="Laxminath Tours & Travels" 
              className="w-48 h-auto object-contain bg-white rounded-xl p-2 shadow-sm" 
            />
          </div>
          <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight drop-shadow-md">
            Laxminath Tours & Travels
          </h1>
          <p className="text-xl text-blue-200 font-light italic">
            "Travel with us..."
          </p>
          
          {/* Trust Indicators */}
          <div className="mt-12 flex gap-6 text-sm text-blue-200">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-fuchsia-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              Secure Booking
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-fuchsia-400" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              24/7 Support
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: The Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-16 relative bg-gray-50">
        <div className="w-full max-w-md bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-gray-100">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <img src="/logo.png" alt="Logo" className="w-32 mx-auto mb-4" />
          </div>

          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-gray-500 font-medium">{subtitle}</p>
          </div>
          
          {children}

          <div className="mt-8 text-center lg:text-left text-sm text-gray-500 border-t border-gray-100 pt-6">
            {isSignup ? (
              <p>Already have an account? <Link to="/login" className="font-semibold text-blue-600 hover:text-purple-600 transition-colors">Log in</Link></p>
            ) : (
              <p>Don't have an account? <Link to="/signup" className="font-semibold text-blue-600 hover:text-purple-600 transition-colors">Sign up</Link></p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;