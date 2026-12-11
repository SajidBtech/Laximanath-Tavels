import { pool } from "../config/db.js";

export const findUserByEmail = async (email) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
};

export const findUserByPhone = async (phone) => {
  const [rows] = await pool.query("SELECT * FROM users WHERE phone = ?", [phone]);
  return rows[0];
};

export const findUserById = async (id) => {
  // I HAVE ADDED 'role' TO THIS QUERY BELOW
  const [rows] = await pool.query(
    "SELECT user_id, full_name, email, phone, email_verified, phone_verified, role FROM users WHERE user_id = ?",
    [id]
  );
  return rows[0];
};

export const createUser = async ({ full_name, email, phone, password_hash, terms_accepted }) => {
  const [result] = await pool.query(
    `INSERT INTO users (full_name, email, phone, password_hash, terms_accepted)
     VALUES (?, ?, ?, ?, ?)`,
    [full_name, email, phone, password_hash, terms_accepted]
  );
  return result.insertId;
};

export const updateLastLogin = async (id) => {
  await pool.query("UPDATE users SET last_login_at = NOW() WHERE user_id = ?", [id]);
};

// ==========================================
// PROFILE FUNCTIONS
// ==========================================

export const getProfile = async (userId) => {
  const [rows] = await pool.query("SELECT * FROM user_profiles WHERE user_id = ?", [userId]);
  return rows[0] || null;
};

export const upsertProfile = async (userId, profileData) => {
  const { 
    date_of_birth, gender, nationality, address_line, city, 
    state, country, postal_code, passport_number, passport_expiry, 
    emergency_name, emergency_phone 
  } = profileData;

  const dob = date_of_birth === "" ? null : date_of_birth;
  const expiry = passport_expiry === "" ? null : passport_expiry;
  const gen = gender === "" ? null : gender;

  const existing = await getProfile(userId);

  if (existing) {
    await pool.query(
      `UPDATE user_profiles SET 
        date_of_birth = ?, gender = ?, nationality = ?, address_line = ?, 
        city = ?, state = ?, country = ?, postal_code = ?, passport_number = ?, 
        passport_expiry = ?, emergency_name = ?, emergency_phone = ? 
       WHERE user_id = ?`,
      [dob, gen, nationality, address_line, city, state, country, 
       postal_code, passport_number, expiry, emergency_name, emergency_phone, userId]
    );
  } else {
    await pool.query(
      `INSERT INTO user_profiles (
        user_id, date_of_birth, gender, nationality, address_line, city, 
        state, country, postal_code, passport_number, passport_expiry, 
        emergency_name, emergency_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, dob, gen, nationality, address_line, city, state, 
       country, postal_code, passport_number, expiry, emergency_name, emergency_phone]
    );
  }
};