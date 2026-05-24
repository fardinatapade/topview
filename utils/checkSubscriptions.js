const User = require("../models/User");

const checkSubscriptions =
  async () => {
    try {
      const now = new Date();

      await User.updateMany(
        {
          isSubscribed: true,

          subscriptionExpiresAt: {
            $lt: now,
          },
        },
        {
          $set: {
            isSubscribed: false,
            subscriptionPlan: "Free",
            subscriptionStartDate: null,
            subscriptionExpiresAt: null,
          },
        }
      );

      console.log(
        "Subscription check completed"
      );
    } catch (error) {
      console.log(error);
    }
  };

module.exports =
  checkSubscriptions;