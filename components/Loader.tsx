import React, { FC } from 'react';

const Loader: FC = () => (
  <div className="flex flex-col items-center justify-center space-y-4">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500"></div>
    <p className="text-lg text-purple-300">Generating your story...</p>
  </div>
);

export default Loader;
