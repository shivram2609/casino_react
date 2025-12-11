"use client";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getSkillGames } from "@/services/api";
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
  is_skill_game?: boolean;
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
        const games = await getSkillGames();
        setGames(games);
      } catch (error) {
        console.error("Error fetching games:", error);
        toast.error("Failed to load games.");
      }
    }
    fetchGames();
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

  return (
    <>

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
                  <button className="btn btn-primary" style={{ marginRight: "0px" }}>Skill Games</button>
                </div>
              </div>
            </div>
          </div>
          <div className="topgames-grid">
            {/* <Slider {...settings}> */}
            <div className="row">
              {games.map((game, index) => (
                <div key={index} className="col-lg-3 col-6">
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
            {/* </Slider> */}

          </div>
        </div>
      </section>

    </>
  );
}
