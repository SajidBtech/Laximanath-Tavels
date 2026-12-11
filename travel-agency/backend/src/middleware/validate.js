export const validateSignup = (req, res, next) => {
  const { full_name, email, phone, password, terms_accepted } = req.body;
  const errors = [];

  if (!full_name || full_name.trim().length < 2) errors.push("Full name is required");
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.push("Valid email is required");
  if (!phone || !/^[0-9+\-\s]{7,15}$/.test(phone)) errors.push("Valid phone is required");
  if (!password || password.length < 6) errors.push("Password must be at least 6 chars");
  if (terms_accepted !== true) errors.push("You must accept terms");

  if (errors.length) return res.status(400).json({ errors });
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });
  next();
};