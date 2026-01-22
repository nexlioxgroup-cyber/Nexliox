import React from 'react';

export default function TrendingPage() {
  return (
    <div data-testid="quickcast-trending" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Trending Topics</h1>
      <ul className="space-y-2">
        <li className="p-3 border rounded bg-white">#Nexliox</li>
        <li className="p-3 border rounded bg-white">#QuickCast</li>
      </ul>
    </div>
  );
}
