import React from 'react';

export default function MessageRequestsPage() {
  return (
    <div data-testid="quickcast-message-requests" className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Message Requests</h1>
      <div className="border rounded p-4 bg-white">Requests from people you don't follow.</div>
    </div>
  );
}
