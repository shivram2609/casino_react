import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import authRoutes from "./routes/authRoutes";
import balanceRoutes from "./routes/balanceRoutes";
import activityRoutes from "./routes/activityRoutes";
import subscriberRoutes from "./routes/subscriberRoutes";
import bankCashRoutes from "./routes/bankCashRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import jackpotRoutes from "./routes/jackpotRoutes";
import megafairRoutes from "./routes/megafairRoutes";
import { xmlParser } from "./middleware/xmlParser";
import popokRoutes from "./routes/popokRoutes";
import faziRoutes from "./routes/faziRoutes";
import faziPromotionsRoutes from "./routes/faziPromotionsRoutes";
import mascotRoutes from "./routes/mascotRoutes";
import adminRoutes from "./routes/adminRoutes";
import mascotAdminRoutes from "./routes/mascotAdminRoutes";
dotenv.config();

const app = express();

// ✅ Middleware to parse JSON requests
app.use(bodyParser.json());

// ✅ Middleware to parse URL-encoded requests (Fix for Paygate10!)
app.use(bodyParser.urlencoded({ extended: true })); // Parse URL-encoded data for Paygate10 webhooks

// ✅ Middleware to parse XML requests
app.use(bodyParser.text({ type: 'application/xml' }));
app.use(xmlParser);

app.use(cors());
app.use("/api/auth", authRoutes);
app.use("/api/balance", balanceRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/subscribe", subscriberRoutes);
app.use("/api/bankCash", bankCashRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/jackpot", jackpotRoutes);
app.use("/api/popok", popokRoutes);
app.use("/api/fazi", faziRoutes);
app.use("/api/mascot", mascotRoutes);
app.use("/api/admin/mascot", mascotAdminRoutes);
app.use("/api/admin/fazi-promotions", faziPromotionsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", megafairRoutes);
// Serve games as static files
app.use("/games", express.static(path.join(__dirname, "../public/games")));

// Function to scan the `/games` directory and find entry files
const getAvailableGames = (): { name: string; url: string; image: string }[] => {
  const gamesDir = path.join(__dirname, "../public/games");
  const games: { name: string; url: string; image: string }[] = [];

  if (!fs.existsSync(gamesDir)) {
    console.error("⚠️ Games directory not found!");
    return games;
  }

  fs.readdirSync(gamesDir).forEach((folder) => {
    const gamePath = path.join(gamesDir, folder);

    if (fs.lstatSync(gamePath).isDirectory()) {
      const htmlFiles = fs.readdirSync(gamePath).flatMap((subdir) => {
        const subdirPath = path.join(gamePath, subdir);
        if (fs.lstatSync(subdirPath).isDirectory()) {
          return fs.readdirSync(subdirPath).filter((file) => file.endsWith(".html")).map((file) => path.join(subdir, file));
        }
        return [];
      });

      if (htmlFiles.length > 0) {
        games.push({ name: folder, url: `/games/${folder}/${htmlFiles[0]}`, image: `/${folder}.png` });
      }
    }
  });

  return games;
};

// API Route to list available games
app.get("/api/games", (req, res) => {
  const games = getAvailableGames();
  res.json({ games });
});

app.get("/api/games/:gameName", (req, res) => {
  const games = getAvailableGames();
  const game = games.find((g) => g.name === req.params.gameName);

  if (!game) {
    res.status(404).json({ message: "Game not found" });
    return;
  }

  res.json(game);
});

app.get('/api/config', (req, res) => {
  res.json({ frontendUrl: process.env.FRONTEND_URL, backendUrl: process.env.BACKEND_URL });
});

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Server Error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
