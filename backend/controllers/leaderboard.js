import User from "../models/user.js";

const leaderboardController = async (req, res) => {
  try {
    const people = await User.find()
      .sort({ coins: -1 })
      .select("-password -otp -mobile -email");

    res.status(200).json(people);
  } catch (error) {
    console.error("Leaderboard fetch error:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
};

export default leaderboardController;