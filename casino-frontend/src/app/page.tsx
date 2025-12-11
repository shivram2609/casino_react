"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getGames, getJackpots, getSkillGames, getPopokGames, getFaziGames, getMascotGames } from "@/services/api";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css"; // Import toast styles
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
  const [gamesSkill, setGamesSkill] = useState<GameProps[]>([]);
  const [jackpots, setJackpots] = useState<{
    mega_jackpot: string;
    major_jackpot: string;
    minor_jackpot: string;
    loading: boolean;
  }>({
    mega_jackpot: "0.00",
    major_jackpot: "0.00",
    minor_jackpot: "0.00",
    loading: true,
  });

  const [popokSlots, setPopokSlots] = useState<any[]>([]);
  const [popokCrashGames, setPopokCrashGames] = useState<any[]>([]);
  const [faziGames, setFaziGames] = useState<any[]>([]);
  const [mascotGames, setMascotGames] = useState<any[]>([]);


  // const [selectedGame, setSelectedGame] = useState<GameProps | null>(null);
  // Shuffle games every time games array updates
  // Shuffle New Games independently
  // Shuffle New Games independently
  const shuffledNewGames = useMemo(() => {
    return [...games].sort(() => Math.random() - 0.5).slice(0, 20);
  }, [games]);

  // Shuffle Top Games independently
  const shuffledTopGames = useMemo(() => {
    return [...games].sort(() => Math.random() - 0.5).slice(0, 20);
  }, [games]);

  // Select specific games for Card Games (fixing the reference)
  const selectedGames = useMemo(() => {
    const gameNames = ["3d-blackjack", "deuces-wild", "joker-poker", "jacks-or-better"];
    return [...games]
      .filter(game => gameNames.includes(game.name)) // Filter by name
      .sort(() => Math.random() - 0.5) // Shuffle results
      .slice(0, 4); // Limit to 4
  }, [games]);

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
        setGames(data.games);
        setGamesSkill(dataSkill);
        console.log('dataSkill', dataSkill)
      } catch (error) {
        console.error("Error fetching games:", error);
        toast.error("Failed to load games.");
      }
    }
    fetchGames();
  }, []);

  useEffect(() => {
    async function fetchJackpots() {
      try {
        const data = await getJackpots();
        setJackpots({
          mega_jackpot: data.jackpot.mega_jackpot,
          major_jackpot: data.jackpot.major_jackpot,
          minor_jackpot: data.jackpot.minor_jackpot,
          loading: false,
        });
        // console.log(data.jackpot)
      } catch (error) {
        console.error("Error fetching jackpots:", error);
        setJackpots(prev => ({ ...prev, loading: false }));
      }
    }

    fetchJackpots();
  }, []);

  useEffect(() => {
    async function fetchPopokGames() {
      try {
        const grouped = await getPopokGames();
        const slots = (grouped.slots || []).slice().sort((a: any, b: any) => b.id - a.id);
        const crashGames = (grouped.crashGames || []).slice().sort((a: any, b: any) => b.id - a.id);
        // console.log('grouped.slots', grouped.slots)
        // console.log('slots desc', slots)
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
        const data = await getFaziGames();
        // Filter games to only include WildHot40 and BonusEpicCrown
        const filteredFreeSpinGames = data.filter((game: any) =>
          game["Game ID"] === "WildHot40" || game["Game ID"] === "BonusEpicCrown"
          || game["Game ID"] === "ChilliRespin"
        );
        const filteredNonFreeSpinGamesTop3 = data.filter((game: any) =>
          game["Game ID"] !== "WildHot40" && game["Game ID"] !== "BonusEpicCrown"
          && game["Game ID"] !== "ChilliRespin"
        );
        setFaziGames([...filteredFreeSpinGames, ...filteredNonFreeSpinGamesTop3]);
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
        // Handle the new data structure with Games property and limit to first 8 games
        const games = data.Games || data || [];
        // setMascotGames(games.slice(0, 8));
        setMascotGames(games);
      } catch (error) {
        console.error("Error fetching Mascot games:", error);
      }
    }
    fetchMascotGames();
  }, []);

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
  }

  const handlePlayButtonFazi = async (gameId: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/fazi_games/${encodeURIComponent(gameId)}`);
  }

  const handlePlayButtonMascot = async (gameId: string) => {
    if (isMobileDevice()) {
      requestFullscreenAndRotate();
    }
    router.push(`/mascot_games/${encodeURIComponent(gameId)}`);
  }

  const AllGamesButton = async (link: string = "/all_games") => {
    router.push(link)
  }


  // Capitalize game names
  // const capitalize = (name: string) => {
  //   return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  // };

  // Handle game selection
  // const handleGameStart = (game: GameProps) => {
  //   setSelectedGame(game);
  //   // toast.info(`Starting ${game.name}...`);
  // };

  const PrevArrow = (props: any) => {
    const { onClick } = props;
    return (
      <div
        className="slidelefticon"
        onClick={onClick}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M9.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l192 192c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L77.3 256 246.6 86.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-192 192z" /></svg>
      </div>
    );
  };

  const NextArrow = (props: any) => {
    const { onClick } = props;
    return (
      <div
        className="sliderright-icon"
        onClick={onClick}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M310.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-192 192c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L242.7 256 73.4 86.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l192 192z" /></svg>
      </div>
    );
  };
  console.log(games.length)
  const settings = {
    dots: false,
    // infinite: false,
    // infinite: shuffledNewGames.length > 10 || shuffledTopGames.length > 10,
    // className: "center",
    // centerMode: true,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 5,
    initialSlide: 0,
    centerPadding: "50px",
    rows: 2,
    slidesPerRow: 1,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true,
          rows: 1,
          dots: false,
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          rows: 1,
          infinite: true
        }
      }
    ]
  };
  const settingsMascot = {
    dots: false,
    // infinite: false,
    // infinite: shuffledNewGames.length > 10 || shuffledTopGames.length > 10,
    // className: "center",
    // centerMode: true,
    speed: 500,
    slidesToShow: 5,
    slidesToScroll: 5,
    initialSlide: 0,
    centerPadding: "50px",
    rows: 2,
    slidesPerRow: 1,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: true
        }
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          infinite: true,
          rows: 1,
          dots: false,
        }
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          rows: 1,
          infinite: true
        }
      }
    ]
  };
  // if (selectedGame) {
  //   return (
  //     <div className="container mt-2">
  //       {/* <ToastContainer /> */}
  //       {/* <div className="game-header"> */}
  //         {/* <button className="btn btn-secondary mb-3" onClick={() => setSelectedGame(null)}>
  //           ⬅ Back to Dashboard
  //         </button>
  //         <h3>{capitalize(selectedGame.name)}</h3>
  //       </div> */}
  //       <GameFrame game={selectedGame} />
  //     </div>
  //   );
  // }
  const bannerslide = {
    dots: true,
    infinite: true,
    speed: 4000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    arrows: false
  };
  const formatCurrency = (value: string | number) => {
    const number = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-US", {
      style: "decimal",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(number);
  };

  const cardGameSliderSettings = {
    ...settings,
    infinite: false, // Ensure NO infinite scroll for Card Games
  };
  // console.log(jackpots);
  return (
    // <div className="container mt-5">
    //   <h2>Dashboard</h2>

    //   {/* Show success message after login */}
    //   {message && <div className="alert alert-success">{message}</div>}

    //   <p>Balance: {balance !== null ? `$${balance}` : "Loading..."}</p>
    //   <h3 className="mt-4">Recent Activity</h3>
    //   <ul className="list-group">
    //     {activity.length > 0 ? activity.map((item, idx) => (
    //       <li key={idx} className="list-group-item">{item.description}</li>
    //     )) : <p>No activity found.</p>}
    //   </ul>
    // </div>
    <>
      {status == "unauthenticated" && (
        <>
          <section className="herobanner">
            <div className="container-fluid">
              <Slider {...bannerslide}>
                <div>
                  <div className="row">
                    <div className="col-xl-5">
                      <div className="herobannercontent">
                        <h6>+150 Free Spins</h6>
                        <h1>100% up to € 200 <br /> Welcome Bonus</h1>
                        {/* <p>Get 1 000 Free Spins +250% on your deposit</p> */}
                        <div className="playgamebtn">


                          {/* <button className="btn btn-primary">Registration</button> */}
                          <Link className={`btn btn-primary me-2`} href="/signup">
                            Registration
                          </Link>
                          <Link className={`btn-default`} href={"/login"}>Play now</Link>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-7 bannerrightmain">
                      <div className="banner-rightimg">
                        <img src="/hero-banner1.png" className="img-fluid webherobanner"></img>
                        {/* <img src="/hero-bannermobile.png" className="img-fluid mobileherobanner"></img> */}
                        <picture>
                          <source srcSet="/hero-bannermobile.webp" type="image/webp" />
                          <img src="/hero-bannermobile.png" className="img-fluid mobileherobanner" alt="Hero Banner" />
                        </picture>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="row">
                    <div className="col-xl-5">
                      <div className="herobannercontentdata">
                        <div className="doticonlist">
                          <img src="/doticonbanner.png"></img>
                        </div>
                        <div className="megaJackpot">
                          <div className="megajackpoticon">
                            <img src="/headerbannericon.png"></img>
                          </div>
                          <div className="megajackpottext">
                            <p>MEGA JACKPOT</p>
                            <h6>€ {jackpots.loading ? "..." : formatCurrency(jackpots.mega_jackpot)}</h6>
                          </div>
                        </div>
                        <div className="jacpotlist">
                          <div className="majorJackpot">
                            <div className="megajackpoticon">
                              <img src="/headerbannericon.png"></img>
                            </div>
                            <div className="megajackpottext">
                              <p>Major Jackpot</p>
                              <h6>€ {jackpots.loading ? "..." : formatCurrency(jackpots.major_jackpot)}</h6>
                            </div>
                          </div>
                          <div className="minorJackpot">
                            <div className="megajackpoticon">
                              <img src="/headerbannericon.png"></img>
                            </div>
                            <div className="minorjackpottext">
                              <p>Minor Jackpot</p>
                              <h6>€ {jackpots.loading ? "..." : formatCurrency(jackpots.minor_jackpot)}</h6>
                            </div>
                          </div>
                        </div>
                        {/* <p>Get 1 000 Free Spins +250% on your deposit</p> */}
                        <div className="playgamebtn">
                          <>
                            {/* <button className="btn btn-primary">Registration</button> */}
                            <Link className={`btn btn-primary me-2`} href="/signup">
                              Registration
                            </Link>
                            <Link className={`btn-default`} href={"/login"}>Play now</Link>
                          </>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-7 bannerrightmain">
                      <div className="banner-rightimg">
                        <img src="/herobanner3.png" className="img-fluid webherobanner"></img>
                        {/* <img src="/hero-banner1mobile.png" className="img-fluid mobileherobanner"></img> */}
                        <picture>
                          <source srcSet="/hero-banner3mobile.webp" type="image/webp" />
                          <img src="/hero-banner3mobile.png" className="img-fluid mobileherobanner" alt="Hero Banner" />
                        </picture>
                      </div>
                    </div>
                  </div>
                </div>
                <div>
                  <div className="row">
                    <div className="col-xl-5">
                      <div className="herobannercontent">
                        <h6>+150 Free Spins</h6>
                        <h1>100% up to € 200 <br /> Welcome Bonus</h1>
                        {/* <p>Get 1 000 Free Spins +250% on your deposit</p> */}
                        <div className="playgamebtn">

                          <>
                            {/* <button className="btn btn-primary">Registration</button> */}
                            <Link className={`btn btn-primary me-2`} href="/signup">
                              Registration
                            </Link>
                            <Link className={`btn-default`} href={"/login"}>Play now</Link>
                          </>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-7 bannerrightmain">
                      <div className="banner-rightimg">
                        <img src="/hero-banner2.png" className="img-fluid webherobanner"></img>
                        {/* <img src="/hero-banner1mobile.png" className="img-fluid mobileherobanner"></img> */}
                        <picture>
                          <source srcSet="/hero-banner1mobile.webp" type="image/webp" />
                          <img src="/hero-banner1mobile.png" className="img-fluid mobileherobanner" alt="Hero Banner" />
                        </picture>
                      </div>
                    </div>
                  </div>
                </div>

              </Slider>
            </div>
          </section>
        </>
      )}

      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>Skill Games</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary" style={{ marginRight: '0px' }}>All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            {gamesSkill.map((game, index) => (
              <div key={index} className="col-lg-2 col-6 skill-game">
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
            ))
            }
          </div>
        </div>
      </section>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>Slots</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary">All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...settings}>
                  {faziGames.map((game, index) => (
                    <div key={index}>
                      <div className="topgamedata fazi-games">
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
                  ))
                  }
                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>Mascot Slots</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary">All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...settingsMascot}>
                  {mascotGames.map((game, index) => (
                    <div key={index}>
                      <div className="topgamedata mascot-games">
                        <div className="card" onClick={() => handlePlayButtonMascot(game.Id)}>
                          <img src={`/mascot-images/${game.Id}.jpeg`} className="fullgame"
                            alt={game.Name}
                            onError={e => {
                              e.currentTarget.style.display = 'none';
                              const fallbackImages = document.querySelectorAll(`.fallback-mascotgame-${game.Id}`);
                              fallbackImages.forEach(fallback => {
                                (fallback as HTMLElement).style.display = 'flex';
                              });
                            }}></img>
                          <div
                            className={`fallback-mascotgame-${game.Id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              height: '105px',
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
                  ))
                  }
                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>Instant Games</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary">All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...settings}>
                  {popokCrashGames.map((game, index) => (
                    <div key={index}>
                      <div className="topgamedata popok">
                        <div className="card" onClick={() => handlePlayButtonPopOk(game.gameName)}>
                          <div
                            id={`fallback-${game.id}`}
                            className={`fallback-${game.id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              minHeight: '176px',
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
                          <img src={`${game.thumbnail}`} className="fullgame" style={{ minHeight: '176px' }}
                            onError={e => {
                              e.currentTarget.style.zIndex = '-1';
                              // game.hideImage = true;
                              const fallbacks = document.querySelectorAll(`.fallback-${game.id}`);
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
                  ))
                  }

                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>More Slots</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary">All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...settings}>
                  {popokSlots.map((game, index) => (
                    <div key={`crashgame-${index}`}>
                      <div className="topgamedata popok">
                        <div className="card" onClick={() => handlePlayButtonPopOk(game.gameName)}>
                          <div
                            id={`fallback-${game.id}`}
                            className={`fallback-${game.id}`}
                            style={{
                              display: 'none',
                              background: '#000',
                              color: '#fff',
                              width: '100%',
                              minHeight: '176px',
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
                          <img src={`${game.thumbnail}`} className="fullgame" style={{ minHeight: '176px' }}
                            onError={e => {
                              e.currentTarget.style.zIndex = '-1';
                              // game.hideImage = true;
                              const fallbacks = document.querySelectorAll(`.fallback-${game.id}`);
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
                  ))
                  }

                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="topgamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./newgameicon.svg"></img>
                  <h2>Top Games</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary">All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...settings}>
                  {shuffledNewGames.map((game, index) => (
                    <div key={index}>
                      <div className="topgamedata">
                        <div className="card" onClick={() => handlePlayButton(game.name)}>
                          <img src={`${game.image}`} className="fullgame"></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                              {/* <Link href={`/game/${game.name}`}><img src="./Play_btn_icon.png"></img></Link> */}
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))
                  }

                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="livegamemain">
        <div className="container-fluid">
          <div className="row">
            <div className="col-lg-12">
              <div className="topgamelist">
                <div className="topgamecontent">
                  <img src="./livegameicon.svg"></img>
                  <h2>Card Games</h2>
                </div>
                <div className="topgamebtn">
                  <button onClick={() => AllGamesButton()} className="btn btn-primary" style={{ marginRight: "16px" }}>All Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="row">
            <div className="col-lg-12">
              <div className="topgameslider">
                <Slider {...cardGameSliderSettings}>
                  {selectedGames.map((game, index) => (
                    <div key={index}>
                      <div className="topgamedata">
                        <div className="card" onClick={() => handlePlayButton(game.name)}>
                          <img src={`${game.image}`} className="fullgame"></img>
                          <div className="overlay">
                            <div className="playnow">
                              <button className="btn-primarylist"><img src="./Play_btn_icon.png"></img></button>
                              {/* <Link href={`/game/${game.name}`}><img src="./Play_btn_icon.png"></img></Link> */}
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  ))
                  }

                </Slider>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
