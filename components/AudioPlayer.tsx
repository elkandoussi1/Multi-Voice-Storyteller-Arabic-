import React, { FC } from 'react';

interface AudioPlayerProps {
  audioUrl: string;
}

const AudioPlayer: FC<AudioPlayerProps> = ({ audioUrl }) => (
  <div className="w-full max-w-2xl mt-8 p-6 bg-gray-800 rounded-xl shadow-lg flex flex-col items-center space-y-4">
    <h3 className="text-xl font-bold text-purple-300">Your Story is Ready!</h3>
    <audio controls src={audioUrl} className="w-full">
      Your browser does not support the audio element.
    </audio>
    <a
      href={audioUrl}
      download="story.wav"
      className="w-full sm:w-auto text-center bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 flex items-center justify-center space-x-2"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-5 w-5"
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path
          fillRule="evenodd"
          d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
          clipRule="evenodd"
        />
      </svg>
      <span>Download WAV</span>
    </a>
  </div>
);

export default AudioPlayer;
