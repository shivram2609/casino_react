import { Request, Response } from "express";
import UserActivity from "../models/userActivity";
import { CustomRequest } from "../types";
import User from "../models/userModel";
import { Op } from "sequelize";

// **Save User Activity**
export const saveActivity = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  let { gameName, result, betAmount,winAmount } = req.body;

  // Ensure 'result' is lowercase
  result = result.toLowerCase();
  // console.log("result", result,!["win", "lose"].includes(result));
  // Validate allowed values
  if (!["win", "lose","even"].includes(result)) {
    res.status(400).json({ message: "Invalid result value. Must be 'win' or 'lose' or 'even'." });
    return;
  }

  try {
    await UserActivity.create({
      userId,
      gameName,
      result,
      betAmount,
      winAmount,
    });

    res.status(201).json({ message: "Activity recorded" });
  } catch (error) {
    console.error("Error saving activity:", error);
    res.status(500).json({ message: "Error saving activity" });
  }
};

// **Get User Activity**
export const getActivity = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;

  try {
    const activities = await UserActivity.findAll({ where: { userId } });

    res.status(200).json({ activities });
  } catch (error) {
    res.status(500).json({ message: "Error fetching activity" });
  }
};


export const saveProfile = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { user } = req.body;

  try {
    const existingUser = await User.findOne({ where: { id: userId } });

    if (!existingUser) {
      res.status(400).json({ error: "User not found" });
      return;
    }

    const updatedUserDetails = {
      firstname: user.firstname || existingUser.firstname,
      lastname: user.lastname || existingUser.lastname,
      email: user.email || existingUser.email,
      phone: user.phone || existingUser.phone,
    };

    if (
      !updatedUserDetails.firstname ||
      !updatedUserDetails.lastname ||
      !updatedUserDetails.email ||
      !updatedUserDetails.phone
    ) {
      res.status(400).json({ error: "All user details (first name, last name, email, phone) are required." });
      return;
    }

    // ✅ Check if email is already taken by another user
    if (user.email && user.email !== existingUser.email) {
      const emailExists = await User.findOne({
        where: { email: user.email, id: { [Op.ne]: userId } }, // Exclude current user
      });

      if (emailExists) {
        res.status(400).json({ error: "Email already exists. Please use another one." });
        return;
      }
    }

    await existingUser.update({
      firstname: updatedUserDetails.firstname,
      lastname: updatedUserDetails.lastname,
      email: updatedUserDetails.email,
      phone: updatedUserDetails.phone,
    });

    res.json({ success: true, message: "Successfully saved user details" });

  } catch (error) {
    console.error("Error saving user details:", error);
    res.status(500).json({ message: "Error saving user details" });
  }
};


