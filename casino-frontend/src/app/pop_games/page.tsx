"use client";
import { useEffect, useState } from "react";
import { getPopokGames } from "@/services/api";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "@/styles/dashboard.css";

interface PopokGame {
  id: number;
  gameName: string;
  bets: number[];
  thumbnail: string;
  thumbnail300x300?: string;
  thumbnail440x310?: string;
  status: number;
  hideImage?: boolean;
  gameType?: number;
}

interface PopokGamesGrouped {
  slots?: PopokGame[];
  liveCasino?: PopokGame[];
  miniGames?: PopokGame[];
  crashGames?: PopokGame[];
}

export default function PopokGamesPage() {
  const [games, setGames] = useState<PopokGamesGrouped>({});
  const router = useRouter();

  useEffect(() => {
    async function fetchGames() {
      try {
        const data = await getPopokGames();
        setGames(data);
      } catch (error) {
        toast.error("Failed to load Pop games.");
      }
    }
    fetchGames();
  }, []);

  const isMobileDevice = () => {
    return (
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      )
    );
  }
  // Function to request fullscreen & rotate screen (Only on Mobile)
  const requestFullscreenAndRotate = async () => {
    const elem = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
      msRequestFullscreen?: () => Promise<void>;
    };
    if (elem.requestFullscreen) {
      await elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      await elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      await elem.msRequestFullscreen();
    }
  };

  const handlePlayButton = async (game: PopokGame) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/pop_games/${encodeURIComponent(game.gameName)}`);
  };

  // Helper to render a group section
  const renderGameGroup = (group: PopokGame[] | undefined, title: string) => {
    if (!group || group.length === 0) return null;
    // Sort by id descending
    const sorted = [...group].sort((a, b) => b.id - a.id);
    return (
      <section className="topgamemain" key={title}>
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="/newgameicon.svg" alt={title} />
                  <h2>{title}</h2>
                </div>
                <div className="topgamebtn">
                  <button className="btn btn-primary" style={{ marginRight: "0px" }}>{title}</button>
                </div>
              </div>
            </div>
          </div>
          <div className="topgames-grid">
            <div className="row">
              {sorted.map((game, index) => (
                <div key={game.id} className="col-lg-3 col-6">
                  <div className="topgamedatas popgames">
                    <div className="card" onClick={() => handlePlayButton(game)} style={{ position: 'relative', minHeight: '220px', background: '#000' }}>
                      <img
                        src={game.thumbnail}
                        className="fullgame"
                        alt={game.gameName}
                        style={{ display: game.hideImage ? 'none' : 'block', width: '100%', height: '220px', objectFit: 'cover', background: '#000' }}
                        onError={e => {
                          e.currentTarget.style.display = 'none';
                          game.hideImage = true;
                          const fallback = document.getElementById(`fallback-${game.id}`);
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                      <div
                        id={`fallback-${game.id}`}
                        style={{
                          display: game.hideImage ? 'flex' : 'none',
                          background: '#000',
                          color: '#fff',
                          width: '100%',
                          height: '122px',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          fontWeight: 600,
                          fontSize: 20
                        }}
                      >
                        {game.gameName}
                      </div>
                      <div className="overlay">
                        <div className="playnow">
                          <button className="btn-primarylist"><img src="/Play_btn_icon.png" alt="Play" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  };

  return (
    <>
      {renderGameGroup(games.slots, "Slots")}
      {renderGameGroup(games.liveCasino, "Live Casino")}
      {renderGameGroup(games.miniGames, "Mini Games")}
      {renderGameGroup(games.crashGames, "Instant Games")}
    </>
  );
} 