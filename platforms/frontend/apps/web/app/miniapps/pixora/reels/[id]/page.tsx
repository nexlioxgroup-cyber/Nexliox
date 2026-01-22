'use client';
import React, { useState } from 'react';

export default function ReelViewerPage({ params }: { params: { id: string } }) {
  const [playing, setPlaying] = useState(false);

  return (
    <main data-testid="pixora-reel-viewer" className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Reel Viewer — {params.id}</h1>
      <div className="bg-black text-white aspect-video rounded-lg flex items-center justify-center relative">
        <div>{playing ? 'Playing...' : 'Paused'}</div>
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          aria-label={playing ? 'pause' : 'play'}
          className="absolute bottom-4 right-4 bg-white text-black px-3 py-1 rounded"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
    </main>
  );
}
