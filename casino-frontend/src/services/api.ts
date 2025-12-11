import axios from "axios";
import { getSession, signOut } from "next-auth/react";

declare module "next-auth" {
  interface Session {
    accessToken?: string;
  }
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://192.168.1.17:5000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use(async (config) => {
  const session = await getSession();
  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      signOut();
    }
    return Promise.reject(error);
  }
);

// Fetch all games
export const getGames = async () => {
  const response = await api.get("/games");
  return response.data;
};

// Fetch skill games
export const getSkillGames = async () => {
  return [
    {
      image: "/mega-wild-fish.jpg",
      id: "ext-gf1",
      name: "mega-wild-fish",
      url: "/game/3d-blackjack",
      description: "Play Mega Wild Fish",
      is_skill_game: true
    },
    {
      image: "/mega-candy-cash.jpg",
      id: "ext-sb1",
      name: "mega-candy-cash",
      url: "/game/mega-candy-cash",
      description: "Play Mega Candy Cash",
      is_skill_game: true
    },
    {
      image: "/mega-solitaire.jpg",
      id: "ext-sol1",
      name: "mega-solitaire",
      url: "/game/mega-solitaire",
      description: "Play Mega Solitaire",
      is_skill_game: true
    },
    {
      image: "/mega-bingo-cash.jpg",
      id: "ext-game1",
      name: "mega-bingo-cash",
      url: "/game/mega-bingo-cash",
      description: "Play Mega Bingo Cash",
      is_skill_game: true
    },
    {
      image: "/crazy-zeus-run.jpg",
      id: "ext-zb1",
      name: "crazy-zeus-run",
      url: "/game/crazy-zeus-run",
      description: "Crazy Zeus Run",
      is_skill_game: true
    }
  ];
};

// Start a selected game
export const getGame = async (gameName: string) => {
  const skillGames = await getSkillGames();
  const skillGame = skillGames.find(game => game.name.toLowerCase() === decodeURIComponent(gameName).toLowerCase());
  if (skillGame) {
    return skillGame;
  }
  // Fallback to regular games
  const response = await api.get(`/games/${gameName}`);
  return response.data;
};

export const getJackpots = async () => {
  const res = await api.get("/jackpot");
  // if (!res.ok) throw new Error("Failed to fetch jackpots");
  return res.data;
}

export const getToken = async () => {
  const res = await api.get("/auth/getToken");
  // if (!res.ok) throw new Error("Failed to fetch jackpots");
  return res.data;
}

export const getPopokGames = async () => {
  const response = await api.get("/popok/games");
  return response.data;
};

// Get PopOk game launcher URL
export const getPopokGameLauncherUrl = async (gameId: string) => {
  const response = await api.get(`/popok/games/${gameId}/launcher`);
  return response.data;
};

// Fetch Fazi games directly from public JSON
export const getFaziGames = async () => {
  const response = await fetch('/fazi_games.json');
  if (!response.ok) throw new Error('Failed to fetch Fazi games');
  return response.json();
};

// Fetch Mascot games from API
export const getMascotGames = async () => {
  const response = await api.get("/mascot/games");
  return response.data;
};

export default api;
