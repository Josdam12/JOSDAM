import React from "react";
import backgroundImage from "../assets/images/background.jpg";

export default function BackgroundLayout({ children }) {
  return (
    <div
      className="min-h-screen bg-cover bg-center"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      }}
    >
      <div className="bg-white bg-opacity-80 min-h-screen p-4">
        {children}
      </div>
    </div>
  );
}
