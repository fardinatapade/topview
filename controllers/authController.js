const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const User = require("../models/User");

let otpStore = {};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    otpStore[email] = {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000,
    };

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "TopView OTP Verification",
    html: `
  <div style="margin:0;padding:0;background:#090910;font-family:Arial,sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 16px;">
      
      <div style="background:linear-gradient(145deg,rgba(255,255,255,0.10),rgba(255,255,255,0.04));border:1px solid rgba(255,255,255,0.14);border-radius:24px;padding:28px;text-align:center;color:#ffffff;">
        
        <div style="display:inline-block;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.12);font-size:12px;font-weight:700;margin-bottom:18px;">
          Premium Web-Series Streaming Platform
        </div>

        <h1 style="margin:0;font-size:34px;line-height:1.1;font-weight:900;">
          Verify Your
          <span style="display:block;color:#ff676d;">TopView Account</span>
        </h1>

        <p style="color:rgba(255,255,255,0.72);font-size:15px;line-height:1.7;margin:18px 0;">
          Use the OTP below to complete your email verification. This code is valid for 5 minutes.
        </p>

        <div style="margin:24px auto;padding:18px 20px;border-radius:18px;background:linear-gradient(90deg,#df1020,#ff676d);color:#fff;font-size:34px;font-weight:900;letter-spacing:8px;max-width:260px;">
          ${otp}
        </div>

        <p style="color:rgba(255,255,255,0.56);font-size:13px;line-height:1.6;margin:0;">
          If you did not request this OTP, please ignore this email.
        </p>

      </div>

      <p style="text-align:center;color:rgba(255,255,255,0.42);font-size:12px;margin-top:18px;">
        © 2026 TopView. All rights reserved.
      </p>
    </div>
  </div>
`,
    });

    res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "OTP sending failed",
      error: error.message,
    });
  }
};

const signup = async (req, res) => {
  try {
    const { firstName, lastName, email, otp, password, confirmPassword } =
      req.body;

    if (!firstName || !lastName || !email || !otp || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match",
      });
    }

    const savedOtp = otpStore[email];

    if (!savedOtp) {
      return res.status(400).json({
        success: false,
        message: "Please send OTP first",
      });
    }

    if (savedOtp.expiresAt < Date.now()) {
      delete otpStore[email];

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP",
      });
    }

    if (savedOtp.otp !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      isVerified: true,
      role: "user",
      subscriptionPlan: "Free",
      isSubscribed: false,
    });

    delete otpStore[email];

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        isSubscribed: user.isSubscribed,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Signup failed",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        isSubscribed: user.isSubscribed,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

module.exports = {
  sendOtp,
  signup,
  login,
};