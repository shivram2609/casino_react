import { NextFunction, Request, Response } from "express";
import Jackpot from "../models/jackPot";

export const updateJackpot = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const { mega, major, minor } = req.body;
  try {
    // ✅ Find the single jackpot row (by ID = 1)
    let jackpot = await Jackpot.findOne();

    // ✅ If not found, create it with default values
    if (!jackpot) {
      jackpot = await Jackpot.create({
        mega_jackpot: 22279.00,
        major_jackpot: 12567.00,
        minor_jackpot: 294.00,
      });
      console.log("✅ Created jackpot record with default values.");
    }

    // ✅ Increment jackpots
    await jackpot.increment({
      mega_jackpot: parseFloat(mega),
      major_jackpot: parseFloat(major),
      minor_jackpot: parseFloat(minor),
    });


    res.status(200).json({ message: "Jackpot updated", updated: { mega, major, minor } });
    
  } catch (error) {
    console.error("Jackpot update error:", error);
    res.status(500).json({ message: "Internal server error" });
    return; // Explicitly return to satisfy TypeScript
  }
};

export const getJackpot = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        // ✅ Find the single jackpot row (by ID = 1)
        const jackpot = await Jackpot.findOne();
    
        if (!jackpot) {
          await Jackpot.create({
            mega_jackpot: 22279.00,
            major_jackpot: 12567.00,
            minor_jackpot: 294.00,
          });
        // res.status(404).json({ message: "Jackpot not found" });
        // return; // Explicitly return to satisfy TypeScript
        }
    
        res.status(200).json({ jackpot });
    } catch (error) {
        console.error("Jackpot retrieval error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}