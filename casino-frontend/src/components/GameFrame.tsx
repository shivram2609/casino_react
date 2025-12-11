"use client";
import { useSession } from "next-auth/react";
import React from "react";
// import api from "../services/api";

export interface GameProps {
  id?: string;
  name: string;
  url: string;
  token: string;
  description?: string;
  is_skill_game?: boolean;
  is_popok_game?: boolean;
  launcherUrl?: string;
}
interface GameFrameProps {

  game: GameProps | null;

}

const isMobileDevice = () => {
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    )
  );
}

const GameFrame: React.FC<GameFrameProps> = ({ game }) => {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  if (!game) {
    return <p className="text-center mt-5">No game selected.</p>;
  }
  let gameUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}${game.url}?token=${token}&no-cache=${Date.now()}&start=true&gamename=${game.name}`;

  if (game.is_skill_game) {
    // console.log('game.token',game.token)
    // gameUrl = `${process.env.NEXT_PUBLIC_MF_URL}/cwguestlogin.do?gameId=${game.id}&lang=en&bankId=${process.env.NEXT_PUBLIC_MF_BANK_ID}`;
    gameUrl = `${process.env.NEXT_PUBLIC_MF_URL}/cwstartgamev2.do?token=${game.token}&mode=real&gameId=${game.id}&lang=en&bankId=${process.env.NEXT_PUBLIC_MF_BANK_ID}&homeUrl=${encodeURIComponent('https://betstream.casino/skill_games')}`;
    if (isMobileDevice()) {
      // replace current window location with the game URL
      window.location.replace(gameUrl);
      return null; // Prevent rendering the iframe on mobile devices
    }
  }
  if (game.is_popok_game && game.launcherUrl) {
    gameUrl = game.launcherUrl;
    if (isMobileDevice()) {
      window.location.replace(gameUrl);
      return null;
    }
  }
  return (
    <div style={{ width: "100%", height: "100vh", overflow: "auto", position: "absolute", top: "0px", zIndex: "99" }}>
      {/* <h3 className="text-center mt-3">{game.name.charAt(0).toUpperCase() + game.name.slice(1).toLowerCase()}</h3> */}
      <iframe
        src={gameUrl}
        title={game.name}
        width="100%"
        height="100%"
        frameBorder="0"
        allowFullScreen
        style={{ display: "block" }}
      ></iframe>
    </div>
  );
};

export default GameFrame;
