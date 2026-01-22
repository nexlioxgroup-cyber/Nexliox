import React from 'react';

export default function ThreadPage() {
  return (
    <div data-testid="quickcast-thread" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Thread View</h1>
      <div className="space-y-3">
        <div className="border rounded p-4 bg-white">Original tweet</div>
        <div className="border rounded p-4 bg-white">Reply 1</div>
        <div className="border rounded p-4 bg-white">Reply 2</div>
      </div>
    </div>
  );
}
