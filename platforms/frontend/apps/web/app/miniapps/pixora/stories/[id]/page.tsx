import React from 'react';

export default function StoryViewerPage({ params }: { params: { id: string } }) {
  return (
    <div data-testid="pixora-story-viewer" className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Story Viewer — {params.id}</h1>
      <div className="bg-gray-900 text-white rounded-lg h-96 flex items-center justify-center">Stories viewer placeholder</div>
    </div>
  );
}
