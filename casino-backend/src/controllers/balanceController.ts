import { Request, Response } from "express";
import UserBalance from "../models/userBalance";
import { CustomRequest } from "../types";



// **Get User Balance**
export const getBalance = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;

  try {
    let userBalance = await UserBalance.findOne({ where: { userId } });

    // If user doesn't have a balance, create it
    if (!userBalance) {
      userBalance = await UserBalance.create({ userId, balance: 20.00 });
    }

    res.status(200).json({ balance: userBalance.balance });
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ message: "Error fetching balance" });
  }
};

export const placeBet = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { amount } = req.body;

  try {
    const userBalance = await UserBalance.findOne({ where: { userId } });
    if (!userBalance) {
      res.status(404).json({ message: "Balance not found" });
      return;
    }
    const currentBalance = parseFloat(userBalance.balance.toString());
    const betAmount = parseFloat(amount);
    if (isNaN(betAmount)) {
      res.status(400).json({ message: "Invalid bet amount" });
      return;
    }
    if (betAmount > currentBalance) {
      res.status(400).json({ message: "Insufficient balance" });
      return;
    }
    // ✅ Correct arithmetic operation
    userBalance.balance = currentBalance - betAmount;
    await userBalance.save();
    res.status(200).json({ balance: userBalance.balance });
  } catch (error) {
    console.error("Error placing bet:", error);
    res.status(500).json({ message: "Error placing bet" });
  }
};

// **Update User Balance (Win/Loss)**
export const updateBalance = async (req: CustomRequest, res: Response): Promise<void> => {
  const userId = req.user?.id;
  const { balance } = req.body; // This should be the amount to add/subtract
  console.log("amount", balance);

  try {
    const userBalance = await UserBalance.findOne({ where: { userId } });

    if (!userBalance) {
      res.status(404).json({ message: "Balance not found" });
      return;
    }

    // ✅ Convert to number before updating (if balance is string)
    const currentBalance = parseFloat(userBalance.balance.toString());
    const updateAmount = parseFloat(balance);

    if (isNaN(updateAmount)) {
      res.status(400).json({ message: "Invalid balance update amount" });
      return;
    }

    // ✅ Correct arithmetic operation
    userBalance.balance = updateAmount; // Keeps 2 decimal places

    await userBalance.save();

    res.status(200).json({ balance: userBalance.balance });
  } catch (error) {
    console.error("Error updating balance:", error);
    res.status(500).json({ message: "Error updating balance" });
  }
};

