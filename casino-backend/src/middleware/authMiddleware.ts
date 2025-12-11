import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { CustomRequest } from "../types";

const JWT_SECRET = process.env.JWT_SECRET || "default_secret";

export const authenticate = (req: CustomRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "Access denied, no valid token provided" });
    return;
  }

  try {
    // Extract token correctly
    const token = authHeader.split(" ")[1];

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: number;
      email: string;
      firstname: string;
      lastname: string;
      balance: number;
      exp: number;
      phone:string;
    };

    // Check if token is expired
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      res.status(401).json({ message: "Token expired" });
      return;
    }

    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
    return;
  }
};

