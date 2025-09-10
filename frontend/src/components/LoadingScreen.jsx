import React from "react";

export default function LoadingScreen() {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-white">
      <div className="w-24 h-24 border-4 border-blue-500 border-dashed rounded-full animate-spin"></div>
      <p className="mt-6 text-lg text-gray-700 font-semibold animate-pulse">
        Chargement en cours...
      </p>
    </div>
  );
}
