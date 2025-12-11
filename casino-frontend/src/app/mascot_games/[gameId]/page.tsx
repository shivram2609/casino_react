"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getMascotGames, getToken } from "@/services/api";
import { toast } from "react-toastify";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const MASCOT_GAME_MODE = process.env.NEXT_PUBLIC_MASCOT_GAME_MODE || "live";

export default function MascotGamePage() {
    const params = useParams();
    const gameId = params.gameId as string;
    const [launcherUrl, setLauncherUrl] = useState<string | null>(null);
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
    };

    useEffect(() => {
        if (status === "loading") return;
        if (!session) {
            router.push("/login");
            return;
        }

        async function fetchLauncherUrl() {
            try {
                // Get token for the user
                const tokenRes = await getToken();

                let url = null;

                if (MASCOT_GAME_MODE !== "live") {
                    // Demo mode - create demo session
                    const demoResponse = await fetch('/api/mascot/demo-session', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            gameId,
                            token: tokenRes.token
                        })
                    });

                    if (demoResponse.ok) {
                        const demoData = await demoResponse.json();
                        url = demoData.sessionUrl;
                    } else {
                        throw new Error('Failed to create demo session');
                    }
                } else {
                    // Live mode - create live session
                    const liveResponse = await fetch('/api/mascot/live-session', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            gameId,
                            token: tokenRes.token,
                            userId: tokenRes.userId
                        })
                    });

                    if (liveResponse.ok) {
                        const liveData = await liveResponse.json();
                        url = liveData.sessionUrl;
                    } else {
                        throw new Error('Failed to create live session');
                    }
                }

                if (isMobileDevice()) {
                    // Replace current window location with the game URL
                    window.location.replace(url);
                } else {
                    setLauncherUrl(url);
                }
            } catch (error) {
                if (!isMobileDevice()) {
                    toast.error("Failed to load game.");
                    setNotFound(true);
                }
            } finally {
                setLoading(false);
            }
        }

        fetchLauncherUrl();
    }, [gameId, session, status]);

    if (loading) return <p className="text-center mt-5">Loading...</p>;
    if (notFound || !launcherUrl) return <p className="text-center mt-5"></p>;

    return (
        <div style={{ width: "100%", height: "100vh", overflow: "auto", position: "fixed", top: "0px", zIndex: "99" }}>
            <iframe
                src={launcherUrl}
                title="Mascot Game"
                width="100%"
                height="100%"
                frameBorder="0"
                allowFullScreen
                style={{ display: "block" }}
            ></iframe>
        </div>
    );
} 