"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getFaziGames } from "@/services/api";
import "@/styles/dashboard.css";

interface FaziGame {
    Game: string;
    [key: string]: any;
    "Game ID": string;
    "Demo Link"?: string;
}

export default function FaziGamesPage() {
    const [games, setGames] = useState<FaziGame[]>([]);
    const [filteredGames, setFilteredGames] = useState<FaziGame[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    // Set gamesPerPage based on device type
    const [gamesPerPage, setGamesPerPage] = useState(16);

    useEffect(() => {
        // Detect mobile on first render
        setGamesPerPage(isMobileDevice() ? 12 : 16);
    }, []);

    const router = useRouter();

    useEffect(() => {
        async function fetchGames() {
            try {
                const data = await getFaziGames();
                // Filter games to only include WildHot40 and BonusEpicCrown
                const filteredFreeSpinGames = data.filter((game: any) =>
                    game["Game ID"] === "WildHot40" || game["Game ID"] === "BonusEpicCrown"
                    || game["Game ID"] === "ChilliRespin");
                const filteredNonFreeSpinGames = data.filter((game: any) =>
                    game["Game ID"] !== "WildHot40" && game["Game ID"] !== "BonusEpicCrown"
                    && game["Game ID"] !== "ChilliRespin"
                );
                const allGames = [...filteredFreeSpinGames, ...filteredNonFreeSpinGames];
                setGames(allGames);
                setFilteredGames(allGames);
            } catch (error) {
                // Optionally show a toast
            }
        }
        fetchGames();
    }, []);

    // Filter games based on search term
    useEffect(() => {
        if (searchTerm.trim() === "") {
            setFilteredGames(games);
        } else {
            const filtered = games.filter(game =>
                game.Game.toLowerCase().includes(searchTerm.toLowerCase()) ||
                game["Game ID"].toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredGames(filtered);
        }
        setCurrentPage(1); // Reset to first page when filtering
    }, [searchTerm, games]);

    const isMobileDevice = () => {
        return (
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
                navigator.userAgent
            )
        );
    }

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

    const handlePlayButton = async (game: FaziGame) => {
        if (isMobileDevice()) {
            requestFullscreenAndRotate();
        }
        router.push(`/fazi_games/${encodeURIComponent(game["Game ID"])}`);
    };

    // Pagination logic
    const totalPages = Math.ceil(filteredGames.length / gamesPerPage);
    const paginatedGames = filteredGames.slice((currentPage - 1) * gamesPerPage, currentPage * gamesPerPage);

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
        const maxVisible = isMobile ? 3 : 8;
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
            <style jsx>{`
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
                @media (max-width: 575.98px) {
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
            `}</style>
            <section className="topgamemain">
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-lg-12">
                            <div className="topgamelist">
                                <div className="topgamecontent">
                                    <img src="/newgameicon.svg" alt="Slots" />
                                    <h2>Slots</h2>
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
                                    Found {filteredGames.length} game{filteredGames.length !== 1 ? 's' : ''}
                                    {searchTerm && ` matching "${searchTerm}"`}
                                </p>
                            </div>
                        </div>
                    )}
                    <div className="topgames-grid">
                        {filteredGames.length === 0 ? (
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
                        ) : (
                            <div className="row">
                                {paginatedGames.map((game, index) => (
                                    <div key={game["Game ID"]} className="col-lg-3 col-6">
                                        <div className="topgamedatas fazi-games">
                                            <div className="card" onClick={() => handlePlayButton(game)} style={{ position: 'relative', minHeight: '129px', background: '#000' }}>
                                                <img
                                                    src={game["Image Url"]}
                                                    className="fullgame"
                                                    alt={game.Game}
                                                    style={{ width: '100%', height: '129px', objectFit: 'cover', background: '#000' }}
                                                    onError={e => {
                                                        e.currentTarget.style.display = 'none';
                                                        const fallback = document.getElementById(`fallback-${game["Game ID"]}`);
                                                        if (fallback) fallback.style.display = 'flex';
                                                    }}
                                                />
                                                <div
                                                    id={`fallback-${game["Game ID"]}`}
                                                    style={{
                                                        display: 'none',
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
                                                    {game.Game}
                                                </div>
                                                <div className="overlay" title={game.Game}>
                                                    <div className="playnow">
                                                        <button className="btn-primarylist"><img src="/Play_btn_icon.png" alt="Play" /></button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    {totalPages > 1 && <Pagination />}
                </div>
            </section>
        </>
    );
} 