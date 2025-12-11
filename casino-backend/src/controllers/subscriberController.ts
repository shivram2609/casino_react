import { Request, Response, NextFunction } from "express";
import Subscriber from "../models/subscriber";

export const subscribeUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(400).json({ message: "Email is required." });
            return;
        }

        const existingSubscriber = await Subscriber.findOne({ where: { email } });
        if (existingSubscriber) {
            res.status(400).json({ message: "Email already subscribed." });
            return;
        }

        const newSubscriber = await Subscriber.create({ email });

        res.status(201).json({ message: "Subscription successful", subscriber: newSubscriber });
    } catch (error) {
        console.error("Subscription Error:", error);
        res.status(500).json({ message: "Server error. Please try again later." });
    }
};
