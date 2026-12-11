export const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

// For now just log it. Later plug in email/SMS provider.
export const sendOtp = async (identifier, otp) => {
  console.log(`📨 OTP for ${identifier}: ${otp}`);
};