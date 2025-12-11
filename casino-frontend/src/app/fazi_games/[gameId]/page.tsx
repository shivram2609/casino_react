"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getFaziGames, getToken } from "@/services/api";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const FAZI_GAME_MODE = process.env.NEXT_PUBLIC_FAZI_GAME_MODE || "demo";
const FAZI_GAME_SERVER_URL = process.env.NEXT_FAZI_GAME_SERVER_URL || "https://gameserver-store-dev-15.fazi.rs";

export default function FaziGamePage() {
    const params = useParams();
    const gameId = params.gameId as string;
    const [launcherUrl, setLauncherUrl] = useState<string | null>('abc');
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const { data: session, status } = useSession();
    const router = useRouter();

    const isMobileDevice = () => {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                navigator.userAgent
            )
        );
    }
    useEffect(() => {
        if (status === "loading") return;
        if (!session) {
            router.push("/login");
            return;
        }
        async function fetchLauncherUrl() {
            try {
                const games = await getFaziGames();
                const game = games.find((g: any) => g["Game ID"] === decodeURIComponent(gameId));
                if (!game) {
                    setNotFound(true);
                    setLoading(false);
                    return;
                }
                let url = null;
                if (FAZI_GAME_MODE !== "live" && game["Demo Link"]) {
                    url = game["Demo Link"];
                } else {
                    // Get token for the user
                    const tokenRes = await getToken();

                    const token = tokenRes.token;
                    const userId = tokenRes.userId;
                    // Build the game launch URL (desktop by default)
                    url =
                        `${FAZI_GAME_SERVER_URL}/Home/IntegrationGameLaunchCcy/axnsportsstgbetstream?` +
                        `token=${encodeURIComponent(token)}` +
                        `&integrationPlayerID=${userId}` +
                        `&integrationType=152` +
                        `&moneyType=1` +
                        `&gameName=${encodeURIComponent(game["Game ID"].trim())}` +
                        `&platform=desktop` +
                        `&lobbyUrl=${encodeURIComponent(window.location.origin + "/fazi_games")}` +
                        `&languageCode=eng` +
                        `&currency=EUR`;
                }
                if (isMobileDevice()) {
                    // replace current window location with the game URL
                    window.location.replace(url);
                } else {
                    setLauncherUrl(url);
                }
            } catch (error) {
                // if (!isMobileDevice()) {
                //     toast.error("Failed to load game.");
                //     setNotFound(true);
                // }
            } finally {
                setLoading(false);
            }
        }
        fetchLauncherUrl();
    }, [gameId, session, status]);

    if (loading) return <p className="text-center mt-5">Loading...</p>;
    if (notFound || !launcherUrl) return <p className="text-center mt-5">Game not found.</p>;

    return (
        <div style={{ width: "100%", height: "100vh", overflow: "auto", position: "fixed", top: "0px", zIndex: "99" }}>
            <iframe
                src={launcherUrl}
                title="Fazi Game"
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                style={{ display: "block" }}
            ></iframe>
        </div>
    );
} 