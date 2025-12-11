"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getPopokGames, getPopokGameLauncherUrl } from "@/services/api";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";

export default function PopokGamePage() {
  const params = useParams();
  const gameName = params.gameName as string;
  const [launcherUrl, setLauncherUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const isMobileDevice = () => {
    return (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      )
    );
  }
  useEffect(() => {
    async function fetchLauncherUrl() {
      try {
        const groupedGames = await getPopokGames();
        const allGames = [
          ...(groupedGames.slots || []),
          ...(groupedGames.liveCasino || []),
          ...(groupedGames.miniGames || []),
          ...(groupedGames.crashGames || [])
        ];
        const game = allGames.find((g: { gameName: string }) => g.gameName.toLowerCase() === decodeURIComponent(gameName).toLowerCase());
        if (!game) {
          // setNotFound(true);
          // setLoading(false);
          return;
        }
        const data = await getPopokGameLauncherUrl(game.id);
        if (isMobileDevice()) {
          // replace current window location with the game URL
          window.location.replace(data.launcherURL);
        } else {
          setLauncherUrl(data.launcherURL);
        }
      } catch (error) {
        toast.error("Failed to load game.");
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }
    fetchLauncherUrl();
  }, [gameName]);

  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (notFound || !launcherUrl) return <p className="text-center mt-5">Game not found.</p>;

  return (
    <div style={{ width: "100%", height: "100vh", overflow: "auto", position: "absolute", top: "0px", zIndex: "99" }}>
      <iframe
        src={launcherUrl}
        title="PopOk Game"
        width="100%"
        height="100%"
        frameBorder="0"
        allowFullScreen
        style={{ display: "block" }}
      ></iframe>
    </div>
  );
} 