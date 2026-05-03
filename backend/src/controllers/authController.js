const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { generateToken } = require("../utils/generateToken");
const { validateRegisterBody, validateLoginBody } = require("../utils/validators");

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const regErr = validateRegisterBody({ name, email, password, role });
    if (regErr) return res.status(400).json({ message: regErr });

    const existingUser = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashedPassword,
      role: role === "admin" ? "admin" : "user",
    });

    return res.status(201).json({
      token: generateToken({ id: user._id, role: user.role }),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const loginErr = validateLoginBody({ email, password });
    if (loginErr) return res.status(400).json({ message: loginErr });
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

    return res.json({
      token: generateToken({ id: user._id, role: user.role }),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const me = async (req, res) => {
  return res.json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    },
  });
};

module.exports = { register, login, me };
