const Plan = require("../models/Plan");

const getPlans = async (req, res) => {
  try {
    const plans = await Plan.find({
      isActive: true,
    }).sort({
      price: 1,
    });

    res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch plans",
      error: error.message,
    });
  }
};

const getSinglePlan = async (
  req,
  res
) => {
  try {
    const plan = await Plan.findById(
      req.params.id
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    res.status(200).json({
      success: true,
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch plan",
      error: error.message,
    });
  }
};

const createPlan = async (req, res) => {
  try {
    const { name, price, features } =
      req.body;

    const existingPlan =
      await Plan.findOne({
        name,
      });

    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: "Plan already exists",
      });
    }

    const newPlan = await Plan.create({
      name,
      price,
      features,
    });

    res.status(201).json({
      success: true,
      message:
        "Plan created successfully",
      plan: newPlan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create plan",
      error: error.message,
    });
  }
};

const updatePlan = async (req, res) => {
  try {
    const updatedPlan =
      await Plan.findByIdAndUpdate(
        req.params.id,
        req.body,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedPlan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Plan updated successfully",
      plan: updatedPlan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update plan",
      error: error.message,
    });
  }
};

const deletePlan = async (req, res) => {
  try {
    const deletedPlan =
      await Plan.findByIdAndDelete(
        req.params.id
      );

    if (!deletedPlan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found",
      });
    }

    res.status(200).json({
      success: true,
      message:
        "Plan deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete plan",
      error: error.message,
    });
  }
};

module.exports = {
  getPlans,
  getSinglePlan,
  createPlan,
  updatePlan,
  deletePlan,
};