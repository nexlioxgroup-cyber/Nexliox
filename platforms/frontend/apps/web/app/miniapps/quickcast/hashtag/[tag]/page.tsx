import React from 'react';

export default function HashtagPage({ params }: { params: { tag: string } }) {
  return (
    <div data-testid="quickcast-hashtag" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Hashtag: {params.tag}</h1>
      <div className="border rounded p-4 bg-white">Posts under #{params.tag}</div>
    </div>
  );
}
