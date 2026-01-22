import React from 'react';

export default function LiveViewerPage({ params }: { params: { id: string } }) {
  return (
    <div data-testid="pixora-live-viewer" className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Live Viewer — {params.id}</h1>
      <div className="bg-black text-white rounded-lg h-96 flex items-center justify-center">Live video placeholder</div>
    </div>
  );
}
