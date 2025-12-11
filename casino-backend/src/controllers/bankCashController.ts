import { Request, Response, NextFunction } from "express";
import BankCash from "../models/bankCash";

// ✅ Get global bank cash
export const getBankCash = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const bank = await BankCash.findOne();
    res.status(200).json({ bank_cash: bank?.amount || 0 });
  } catch (error) {
    next(error); // Pass error to Express error handler
  }
};

// ✅ Update bank cash after a game spin
export const updateBankCash = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { amountChange } = req.body; // Amount to add (loss) or subtract (win)

  try {
      let bank = await BankCash.findOne();
      if (!bank) {
          bank = await BankCash.create({ amount: 1000.0 }); // Default bank amount
      }

      const newAmount = parseFloat(amountChange);

      // ✅ Prevent bank cash from going negative
      if (newAmount < 0) {
          res.status(400).json({ error: "Insufficient bank funds!" });
          return; // Explicitly return to satisfy TypeScript
      }

      bank.amount = newAmount;
      await bank.save();

      res.status(200).json({ bank_cash: bank.amount });
  } catch (error) {
      next(error); // Pass error to Express error handler
  }
};

  
