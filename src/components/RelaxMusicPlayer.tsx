"use client";
import React, { useState } from "react";

const RelaxMusicPlayer = () => {
  const tracks = [
    { title: "Calm Background", src: "https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/rain.mp3" },
    { title: "Peaceful Piano", src: "https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/piano.mp3" },
    { title: "Ocean Flow", src: "https://storage.googleapis.com/static.aiforge.studio/dev/sentiheal/ocean.mp3" },
  ];
  const [current, setCurrent] = useState(0);

  return (
    <div className="flex flex-col items-center space-y-3 p-4 bg-slate-900/40 rounded-2xl">
      <h2 className="text-lg text-white font-medium">Relax Music Collection</h2>
      <audio controls autoPlay src={tracks[current].src} className="w-full" />
      <div className="flex gap-2">
        {tracks.map((t, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`px-3 py-1 rounded-lg ${
              i === current ? "bg-indigo-500 text-white" : "bg-gray-700 text-gray-300"
            }`}
          >
            {t.title}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RelaxMusicPlayer;
