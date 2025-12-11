"use client";
import { useEffect, useState } from "react";
import { getMascotGames } from "@/services/api";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "@/styles/dashboard.css";

interface MascotGame {
    Id: string;
    Name: string;
    Description: string;
    SectionId: string;
    Type: string;
    Tags?: string[];
    Format: string;
    Settings?: {
        CoinValue: number;
        Denominations: number[];
    };
    LinesCount?: string;
    BaseBet?: number;
}

export default function MascotGamesPage() {
    const [games, setGames] = useState<MascotGame[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [gamesPerPage, setGamesPerPage] = useState(12);
    const router = useRouter();

    useEffect(() => {
        // Set gamesPerPage based on device type
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        setGamesPerPage(isMobile ? 12 : 16);
    }, []);

    useEffect(() => {
        async function fetchGames() {
            try {
                const data = await getMascotGames();
                // Handle the new data structure with Games property
                setGames(data.Games || data || []);
            } catch (error) {
                toast.error("Failed to load Mascot games.");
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
    };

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

    const handlePlayButton = async (game: MascotGame) => {
        if (isMobileDevice()) {
            requestFullscreenAndRotate();
        }
        router.push(`/mascot_games/${encodeURIComponent(game.Id)}`);
    };

    // Pagination logic
    const totalPages = Math.ceil(games.length / gamesPerPage);
    const paginatedGames = games.slice((currentPage - 1) * gamesPerPage, currentPage * gamesPerPage);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Pagination component styled to match theme
    const Pagination = () => {
        // Determine how many page buttons to show
        const isMobile = isMobileDevice();
        const maxVisible = isMobile ? 3 : 7;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = startPage + maxVisible - 1;
        if (endPage > totalPages) {
            endPage = totalPages;
            startPage = Math.max(1, endPage - maxVisible + 1);
        }
        const pageNumbers = [];
        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }
        return (
            <div style={{ display: 'flex', justifyContent: 'center', margin: '30px 0' }}>
                <button
                    className="btn btn-primary"
                    style={{ margin: '0 8px', background: currentPage === 1 ? '#ccc' : undefined, borderColor: '#CC2929', color: '#fff', minWidth: 40 }}
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                >
                    &lt;
                </button>
                {startPage > 1 && (
                    <>
                        <button
                            className="btn btn-primary"
                            style={{
                                margin: '0 4px',
                                background: currentPage === 1 ? '#CC2929' : '#162432',
                                borderColor: '#CC2929',
                                color: '#fff',
                                fontWeight: currentPage === 1 ? 700 : 400,
                                minWidth: 40
                            }}
                            onClick={() => handlePageChange(1)}
                        >
                            1
                        </button>
                        {startPage > 2 && <span style={{ color: '#fff', margin: '0 4px', alignSelf: 'center' }}>...</span>}
                    </>
                )}
                {pageNumbers.map(page => (
                    <button
                        key={page}
                        className="btn btn-primary"
                        style={{
                            margin: '0 4px',
                            background: currentPage === page ? '#CC2929' : '#162432',
                            borderColor: '#CC2929',
                            color: '#fff',
                            fontWeight: currentPage === page ? 700 : 400,
                            minWidth: 40
                        }}
                        onClick={() => handlePageChange(page)}
                    >
                        {page}
                    </button>
                ))}
                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && <span style={{ color: '#fff', margin: '0 4px', alignSelf: 'center' }}>...</span>}
                        <button
                            className="btn btn-primary"
                            style={{
                                margin: '0 4px',
                                background: currentPage === totalPages ? '#CC2929' : '#162432',
                                borderColor: '#CC2929',
                                color: '#fff',
                                fontWeight: currentPage === totalPages ? 700 : 400,
                                minWidth: 40
                            }}
                            onClick={() => handlePageChange(totalPages)}
                        >
                            {totalPages}
                        </button>
                    </>
                )}
                <button
                    className="btn btn-primary"
                    style={{ margin: '0 8px', background: currentPage === totalPages ? '#ccc' : undefined, borderColor: '#CC2929', color: '#fff', minWidth: 40 }}
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                >
                    &gt;
                </button>
            </div>
        );
    };

    return (
        <>
            <section className="topgamemain">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="topgamelist">
                                <div className="topgamecontent">
                                    <img src="/newgameicon.svg" alt="Mascot Games" />
                                    <h2>Mascot Games</h2>
                                </div>
                                <div className="topgamebtn">
                                    <button className="btn btn-primary" style={{ marginRight: "0px" }}>Mascot Games</button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="topgames-grid">
                        <div className="row">
                            {paginatedGames.map((game, index) => (
                                <div key={game.Id} className="col-lg-3 col-6">
                                    <div className="topgamedatas mascotgames">
                                        <div className="card" onClick={() => handlePlayButton(game)}>
                                            <img
                                                src={`/mascot-images/${game.Id}.jpeg`}
                                                className="fullgame"
                                                alt={game.Name}
                                                onError={e => {
                                                    e.currentTarget.style.display = 'none';
                                                    const fallback = document.getElementById(`fallback-${game.Id}`);
                                                    if (fallback) fallback.style.display = 'flex';
                                                }}
                                            />
                                            <div
                                                id={`fallback-${game.Id}`}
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
                        </div>

                    </div>
                    {totalPages > 1 && <Pagination />}
                </div>
            </section>
        </>
    );
} 