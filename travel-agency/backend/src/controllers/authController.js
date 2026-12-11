import bcrypt from "bcryptjs";
import crypto from "crypto";
import { pool } from "../config/db.js";
import {
  findUserByEmail,
  findUserByPhone,
  createUser,
  findUserById,
  updateLastLogin,
  getProfile,
  upsertProfile
} from "../models/userModel.js";
import { signToken } from "../utils/jwt.js";
import { generateOtp, sendOtp } from "../utils/otp.js";
import { sendResetEmail } from "../utils/email.js";

// 1. SIGNUP
export const signup = async (req, res) => {
  try {
    const { full_name, email, phone, password, terms_accepted } = req.body;

    if (await findUserByEmail(email))
      return res.status(409).json({ message: "Email already registered" });
    if (await findUserByPhone(phone))
      return res.status(409).json({ message: "Phone already registered" });

    const password_hash = await bcrypt.hash(password, 10);
    const userId = await createUser({
      full_name,
      email,
      phone,
      password_hash,
      terms_accepted,
    });

    const otp = generateOtp();
    await sendOtp(email, otp);

    // Note: New signups default to 'customer' role in DB
    const token = signToken({ id: userId, email, role: 'customer' });
    res.status(201).json({
      message: "Signup successful. Verify OTP sent to your email.",
      token,
      user: { user_id: userId, full_name, email, phone, role: 'customer' },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 2. LOGIN (UPDATED WITH ROLE)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    if (!user.is_active)
      return res.status(403).json({ message: "Account disabled" });

    await updateLastLogin(user.user_id);

    // ADDED ROLE TO TOKEN AND USER OBJECT
    const token = signToken({ id: user.user_id, email: user.email, role: user.role });
    
    res.json({
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role, // <-- THIS IS THE CRUCIAL FIX
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 3. GET ME
export const me = async (req, res) => {
  try {
    // findUserById must also return the role (Ensure you updated userModel.js!)
    const user = await findUserById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 4. FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const [users] = await pool.query("SELECT user_id FROM users WHERE email = ?", [email]);
    
    if (users.length === 0) {
      return res.status(200).json({ message: "If an account exists, a reset link was sent." });
    }

    const user = users[0];
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      "INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)",
      [user.user_id, token, expiresAt]
    );

    const resetLink = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
    await sendResetEmail(email, resetLink);

    res.status(200).json({ message: "If an account exists, a reset link was sent." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 5. RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const [resets] = await pool.query(
      "SELECT user_id, expires_at FROM password_resets WHERE token = ?",
      [token]
    );

    if (resets.length === 0) {
      return res.status(400).json({ message: "Invalid or expired token" });
    }

    const resetRecord = resets[0];
    if (new Date() > new Date(resetRecord.expires_at)) {
      return res.status(400).json({ message: "Token has expired" });
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    await pool.query("UPDATE users SET password_hash = ? WHERE user_id = ?", [
      password_hash,
      resetRecord.user_id,
    ]);

    await pool.query("DELETE FROM password_resets WHERE token = ?", [token]);

    res.status(200).json({ message: "Password updated successfully. You can now login." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// 6. GET PROFILE
export const getProfileController = async (req, res) => {
  try {
    const profile = await getProfile(req.user.id);
    res.status(200).json({ profile: profile || {} });
  } catch (err) {
    console.error("GET PROFILE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 7. UPDATE PROFILE
export const updateProfileController = async (req, res) => {
  try {
    await upsertProfile(req.user.id, req.body);
    const updatedProfile = await getProfile(req.user.id);
    res.status(200).json({ message: "Profile updated successfully", profile: updatedProfile });
  } catch (err) {
    console.error("PROFILE UPDATE ERROR:", err); 
    res.status(500).json({ message: "Server error" });
  }
};