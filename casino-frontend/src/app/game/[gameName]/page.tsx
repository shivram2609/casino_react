"use client";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { getGame, getToken, getPopokGameLauncherUrl } from "@/services/api";
import GameFrame from "@/components/GameFrame";
import { GameProps } from "@/components/GameFrame";
import { toast } from "react-toastify";
// import "@/styles/game.css";

// interface GameProps {
//     id: string;
//     name: string;
//     url: string;
//   }

export default function GameSelectionPage() {
  const params = useParams();
  const gameName = params.gameName as string;

  // as unknown as {
  //   data: { 
  //     user: { 
  //         id: string; 
  //         name?: string | null; 
  //         email?: string | null;
  //         phone?:string
  //         balance?: any;  // ✅ Correctly defining balance
  //     },accessToken:any; 
  //   };

  // };
  // const sessionData =useMemo(() => session,[session]);
  // const searchParams = useSearchParams();
  // const successMessage = searchParams.get("success");

  const [selectedGame, setSelectedGame] = useState<GameProps | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFetched, setIsFetched] = useState(false); // ✅ Prevent duplicate calls

  useEffect(() => {
    async function fetchGame() {
      if (isFetched) return; // ✅ Ensures API is called only once

      try {
        setLoading(true);
        const data = await getGame(gameName);
        if (!data) {
          throw new Error(`Game with name "${gameName}" not found.`);
        }
        if (data.is_skill_game) {
          // If it's a skill game, we can set the token directly
          const resp = await getToken();
          if (!resp || !resp.token) {
            throw new Error("Failed to fetch token for skill game.");
          }
          data.token = resp.token; // ✅ Set the token for skill games
        }
        if (data.is_popok_game) {
          // For PopOk games, fetch the launcher URL
          const launcher = await getPopokGameLauncherUrl(data.id);
          data.launcherUrl = launcher.launcherURL;
        }
        setSelectedGame(data);
        setIsFetched(true); // ✅ Marks as fetched
      } catch (error) {
        console.error("Error fetching games:", error);
        toast.error("Failed to load games.");
      } finally {
        setLoading(false);
      }
    }
    fetchGame();
  }, []); // ✅ Only triggers when gameName changes


  if (loading) { return <p className="text-center mt-5">Loading...</p>; }
  // if (!selectedGame) { return <p className="text-center mt-5">No game selected.</p>; }

  return (
    <>
      <GameFrame game={selectedGame} />
    </>
  );
}

