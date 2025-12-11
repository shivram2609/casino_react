"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getGames, getSkillGames, getPopokGames, getFaziGames, getMascotGames } from "@/services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "@/styles/dashboard.css";
import Link from "next/link";
import { stat } from "fs";


interface GameProps {
  image: any;
  id: string;
  name: string;
  url: string;
  description?: string;
  is_skill_game?: boolean; // Added for filtering
}

// interface SliderProps {
//   images: string[];
// }


export default function Dashboard() {
  const { data: session, status } = useSession()
  // console.log(status)
  // const userSession = session?.user
  // as {
  //     data: { 
  //       user: { 
  //           id: string; 
  //           name?: string | null; 
  //           email?: string | null; 
  //           role?: string | null;
  //           balance?: any;  // ✅ Correctly defining balance
  //       },accessToken:any; 
  //     } | null;

  //   };
  // const sessionData =useMemo(() => userSession,[userSession]);
  // const searchParams = useSearchParams();
  // const successMessage = searchParams.get("success");
  const router = useRouter();

  // const [balance, setBalance] = useState<number | null>(null);
  // const [activity, setActivity] = useState<any[]>([]);
  // const [message, setMessage] = useState("");

  const [games, setGames] = useState<GameProps[]>([]);
  // const [selectedGame, setSelectedGame] = useState<GameProps | null>(null);
  // Shuffle games every time games array updates
  // Shuffle New Games independently
  // Shuffle New Games independently
  const shuffledNewGames = useMemo(() => {
    return [...games].sort(() => Math.random() - 0.5).slice(0, 20);
  }, [games]);

  // Shuffle Top Games independently
  // const shuffledTopGames = useMemo(() => {
  //   return [...games].sort(() => Math.random() - 0.5).slice(0, 20);
  // }, [games]);

  // Select specific games for Card Games (fixing the reference)
  const selectedGames = useMemo(() => {
    const gameNames = ["3d-blackjack", "deuces-wild", "joker-poker", "jacks-or-better"];
    return [...games]
      .filter(game => gameNames.includes(game.name)) // Filter by name
      .sort(() => Math.random() - 0.5) // Shuffle results
      .slice(0, 4); // Limit to 4
  }, [games]);

  const [popokSlots, setPopokSlots] = useState<any[]>([]);
  const [popokCrashGames, setPopokCrashGames] = useState<any[]>([]);
  const [faziGames, setFaziGames] = useState<any[]>([]);
  const [mascotGames, setMascotGames] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const depositAmount = localStorage.getItem("depositAmount");
    const status = localStorage.getItem("status");
    const withdrawalAmount = localStorage.getItem("withdrawalAmount");

    if (depositAmount && status == "APPROVED") {
      toast.success(`Deposit of €${depositAmount} successful!`);
      localStorage.removeItem("depositAmount"); // clean up
      localStorage.removeItem("status"); // clean up
    }
    if (depositAmount && status == "FAILED") {
      toast.error(`Deposit of €${depositAmount} Failed or Declined!`);
      localStorage.removeItem("depositAmount"); // clean up
      localStorage.removeItem("status"); // clean up
    }
    if (depositAmount && status == "CANCELLED") {
      toast.error(`Deposit of €${depositAmount} Cancelled!`);
      localStorage.removeItem("depositAmount"); // clean up
      localStorage.removeItem("status"); // clean up
    }
    if (withdrawalAmount) {
      toast.success(`Withdrawal request of €${withdrawalAmount} submitted!`);
      localStorage.removeItem("withdrawalAmount"); // clean up
    }
  }, []);

  useEffect(() => {
    // if (successMessage) {
    //   toast.success(successMessage); // Show success toast
    // }
    // Fetch Available Games
    async function fetchGames() {
      try {
        const data = await getGames();
        const dataSkill = await getSkillGames();
        setGames([...dataSkill, ...data.games]);
      } catch (error) {
        console.error("Error fetching games:", error);
        toast.error("Failed to load games.");
      }
    }
    fetchGames();
  }, []);

  useEffect(() => {
    async function fetchPopokGames() {
      try {
        const grouped = await getPopokGames();
        const slots = (grouped.slots || []).slice().sort((a: any, b: any) => b.id - a.id);
        const crashGames = (grouped.crashGames || []).slice().sort((a: any, b: any) => b.id - a.id);
        setPopokSlots(slots);
        setPopokCrashGames(crashGames);
      } catch (error) {
        console.error("Error fetching PopOk games:", error);
      }
    }
    fetchPopokGames();
  }, []);

  useEffect(() => {
    async function fetchFaziGames() {
      try {
        const games = await getFaziGames();
        // Filter games to only include WildHot40 and BonusEpicCrown
        const filteredFreeSpinGames = games.filter((game: any) =>
          game["Game ID"] === "WildHot40" || game["Game ID"] === "BonusEpicCrown" || game["Game ID"] === "ChilliRespin"
        );
        const filteredNonFreeSpinGames = games.filter((game: any) =>
          game["Game ID"] !== "WildHot40" && game["Game ID"] !== "BonusEpicCrown" && game["Game ID"] !== "ChilliRespin"
        );
        setFaziGames([...filteredFreeSpinGames, ...filteredNonFreeSpinGames]);
      } catch (error) {
        console.error("Error fetching FAZI games:", error);
      }
    }
    fetchFaziGames();
  }, []);

  useEffect(() => {
    async function fetchMascotGames() {
      try {
        const data = await getMascotGames();
        // Handle the new data structure with Games property
        const games = data.Games || data || [];
        setMascotGames(games);
      } catch (error) {
        console.error("Error fetching Mascot games:", error);
      }
    }
    fetchMascotGames();
  }, []);

  // Filter games based on search term
  const filteredGames = useMemo(() => {
    if (searchTerm.trim() === "") {
      return {
        skillGames: games.filter(game => game.is_skill_game),
        popokCrashGames: popokCrashGames,
        popokSlots: popokSlots,
        faziGames: faziGames,
        mascotGames: mascotGames,
        otherGames: games.filter(game => !game.is_skill_game)
      };
    } else {
      const searchLower = searchTerm.toLowerCase();
      return {
        skillGames: games.filter(game =>
          game.is_skill_game &&
          (game.name.toLowerCase().includes(searchLower) ||
            game.description?.toLowerCase().includes(searchLower))
        ),
        popokCrashGames: popokCrashGames.filter(game =>
          game.gameName.toLowerCase().includes(searchLower)
        ),
        popokSlots: popokSlots.filter(game =>
          game.gameName.toLowerCase().includes(searchLower)
        ),
        faziGames: faziGames.filter(game =>
          game.Game.toLowerCase().includes(searchLower) ||
          game["Game ID"].toLowerCase().includes(searchLower)
        ),
        mascotGames: mascotGames.filter(game =>
          game.Name.toLowerCase().includes(searchLower) ||
          game.Id.toLowerCase().includes(searchLower)
        ),
        otherGames: games.filter(game =>
          !game.is_skill_game &&
          (game.name.toLowerCase().includes(searchLower) ||
            game.description?.toLowerCase().includes(searchLower))
        )
      };
    }
  }, [searchTerm, games, popokCrashGames, popokSlots, faziGames, mascotGames]);

  const isMobileDevice = () => {
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }
  // ✅ Function to request fullscreen & rotate screen (Only on Mobile)
  const requestFullscreenAndRotate = async () => {
    const elem = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
      msRequestFullscreen?: () => Promise<void>;
    };

    if (elem.requestFullscreen) {
      await elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) { // ✅ Safari Fix
      await elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) { // ✅ Edge Fix
      await elem.msRequestFullscreen();
    }

  };

  const handlePlayButton = async (gameName: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/game/${gameName}`)

  }

  const handlePlayButtonPopOk = async (gameName: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/pop_games/${encodeURIComponent(gameName)}`);
  };

  const handlePlayButtonFazi = async (gameId: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/fazi_games/${encodeURIComponent(gameId)}`);
  };

  const handlePlayButtonMascot = async (gameId: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/mascot_games/${encodeURIComponent(gameId)}`);
  };

  return (
    <>
      <style jsx>{`
        .five-per-row {
          flex: 0 0 20%;
          max-width: 20%;
        }
        @media (max-width: 991.98px) {
          .five-per-row {
            flex: 0 0 33.333333%;
            max-width: 33.333333%;
          }
        }
        @media (max-width: 575.98px) {
          .five-per-row {
            flex: 0 0 50%;
            max-width: 50%;
          }
          .topgamelist{
            flex-wrap: wrap;
          }
          .topgamebtn{
            flex-basis: 100%;
            margin-top: 10px;
          }
          .topgamebtn input{
            width: 100% !important;
          }
        }
        .topgamedatas .card .fullgame {
          transition: all .3s ease-out;
          min-height: 124px;
        }
        .search-input::placeholder {
          color: #888 !important;
          opacity: 1;
        }
        .search-input::-webkit-input-placeholder {
          color: #888 !important;
        }
        .search-input::-moz-placeholder {
          color: #888 !important;
          opacity: 1;
        }
        .search-input:-ms-input-placeholder {
          color: #888 !important;
        }
      `}</style>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>All Games</h2>
                </div>
                <div className="topgamebtn">
                  <input
                    type="text"
                    placeholder="Search games..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control search-input"
                    style={{
                      width: "250px",
                      background: "#162432",
                      border: "1px solid #CC2929",
                      color: "#fff",
                      borderRadius: "5px",
                      padding: "8px 12px"
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          {searchTerm && (
            <div className="row mb-3">
              <div className="col-12">
                <p style={{ color: "#fff", margin: "10px 0" }}>
                  Found {filteredGames.skillGames.length + filteredGames.popokCrashGames.length + filteredGames.popokSlots.length + filteredGames.faziGames.length + filteredGames.mascotGames.length + filteredGames.otherGames.length} game{(filteredGames.skillGames.length + filteredGames.popokCrashGames.length + filteredGames.popokSlots.length + filteredGames.faziGames.length + filteredGames.mascotGames.length + filteredGames.otherGames.length) !== 1 ? 's' : ''}
                  {searchTerm && ` matching "${searchTerm}"`}
                </p>
              </div>
            </div>
          )}
          <div className="topgames-grid">
            {(() => {
              const totalFilteredGames = filteredGames.skillGames.length + filteredGames.popokCrashGames.length + filteredGames.popokSlots.length + filteredGames.faziGames.length + filteredGames.mascotGames.length + filteredGames.otherGames.length;

              if (totalFilteredGames === 0) {
                return (
                  <div className="row">
                    <div className="col-12 text-center">
                      <div style={{
                        color: "#fff",
                        padding: "40px",
                        fontSize: "18px",
                        background: "#162432",
                        borderRadius: "10px",
                        border: "1px solid #CC2929"
                      }}>
                        {searchTerm ? `No games found matching "${searchTerm}"` : "No games available"}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div className="row">
                  {/* Skill Games */}
                  {filteredGames.skillGames.map((game, index) => (
                    <div key={`skillgame-${index}`} className="col five-per-row">
                      <div className="topgamedatas">
                        <div className="card" onClick={() => handlePlayButton(game.name)}>
                          <img src={`${game.image}`} className="fullgame"></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* PopOk Crash Games */}
                  {filteredGames.popokCrashGames.map((game, index) => (
                    <div key={`crashgame-${index}`} className="col five-per-row">
                      <div className="topgamedatas popok">
                        <div className="card" onClick={() => handlePlayButtonPopOk(game.gameName)}>
                          <div
                            id={`fallback-allgames-${game.id}`}
                            className={`fallback-allgames-${game.id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              minHeight: '222px',
                              height: '100%',
                              alignItems: 'center',
                              textAlign: 'center',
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
                          <img src={`${game.thumbnail}`} className="fullgame" style={{ minHeight: '222px' }}
                            onError={e => {
                              e.currentTarget.style.zIndex = '-1';
                              const fallbacks = document.querySelectorAll(`.fallback-allgames-${game.id}`);
                              fallbacks.forEach(fallback => {
                                (fallback as HTMLElement).style.display = 'flex';
                              });
                            }}></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* PopOk Slots */}
                  {filteredGames.popokSlots.map((game, index) => (
                    <div key={`slotgame-${index}`} className="col five-per-row">
                      <div className="topgamedatas popok">
                        <div className="card" onClick={() => handlePlayButtonPopOk(game.gameName)}>
                          <div
                            id={`fallback-allgames-${game.id}`}
                            className={`fallback-allgames-${game.id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              minHeight: '222px',
                              height: '100%',
                              alignItems: 'center',
                              textAlign: 'center',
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
                          <img src={`${game.thumbnail}`} className="fullgame" style={{ minHeight: '222px' }}
                            onError={e => {
                              e.currentTarget.style.zIndex = '-1';
                              const fallbacks = document.querySelectorAll(`.fallback-allgames-${game.id}`);
                              fallbacks.forEach(fallback => {
                                (fallback as HTMLElement).style.display = 'flex';
                              });
                            }}></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* FAZI Games */}
                  {filteredGames.faziGames.map((game, index) => (
                    <div key={`fazigame-${index}`} className="col five-per-row">
                      <div className="topgamedatas fazi-games">
                        <div className="card" onClick={() => handlePlayButtonFazi(game["Game ID"])}>
                          <img src={`${game["Image Url"]}`} className="fullgame"></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {/* Mascot Games */}
                  {filteredGames.mascotGames.map((game, index) => (
                    <div key={`mascotgame-${index}`} className="col five-per-row">
                      <div className="topgamedatas mascot-games">
                        <div className="card" onClick={() => handlePlayButtonMascot(game.Id)}>
                          <img src={`/mascot-images/${game.Id}.jpeg`} className="fullgame"
                            alt={game.Name}
                            onError={e => {
                              e.currentTarget.style.display = 'none';
                              const fallback = document.getElementById(`fallback-mascotgame-${game.Id}`);
                              if (fallback) fallback.style.display = 'flex';
                            }}></img>
                          <div
                            id={`fallback-mascotgame-${game.Id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              height: '147px',
                              alignItems: 'center',
                              justifyContent: 'center',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              fontWeight: 600,
                              fontSize: 16,
                              textAlign: 'center',
                              padding: '10px'
                            }}
                          >
                            {game.Name}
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
                  {/* Other Games */}
                  {filteredGames.otherGames.map((game, index) => (
                    <div key={`othergame-${index}`} className="col five-per-row">
                      <div className="topgamedatas">
                        <div className="card" onClick={() => handlePlayButton(game.name)}>
                          <img src={`${game.image}`} className="fullgame"></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      </section>
    </>
  );
}
