const Razorpay = require("razorpay");
const crypto = require("crypto");

const User = require("../models/User");
const Plan = require("../models/Plan");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;

    if (!planId) {
      return res.status(400).json({
        success: false,
        message: "Plan ID is required",
      });
    }

    const plan = await Plan.findById(
      planId
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    const options = {
      amount: plan.price * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order =
      await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      order,
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Order creation failed",
      error: error.message,
    });
  }
};

const verifyPayment = async (
  req,
  res
) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      planName,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !userId ||
      !planName
    ) {
      return res.status(400).json({
        success: false,
        message:
          "All payment fields are required",
      });
    }

    const body =
      razorpay_order_id +
      "|" +
      razorpay_payment_id;

    const expectedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(body.toString())
        .digest("hex");

    const isAuthentic =
      expectedSignature ===
      razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message:
          "Payment verification failed",
      });
    }

    const user = await User.findById(
      userId
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const startDate = new Date();

    const expiryDate = new Date(
      startDate
    );

    expiryDate.setMonth(
      expiryDate.getMonth() + 1
    );

    user.isSubscribed = true;

    user.subscriptionPlan =
      planName;

    user.subscriptionStartDate =
      startDate;

    user.subscriptionExpiresAt =
      expiryDate;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Payment successful and subscription activated",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        "Payment verification failed",
      error: error.message,
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
};