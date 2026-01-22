import React from 'react';

export default function DMConversationPage({ params }: { params: { id: string } }) {
  return (
    <div data-testid="quickcast-dm" className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">DM Conversation: {params.id}</h1>
      <div className="border rounded p-4 bg-white">Chat messages will appear here.</div>
    </div>
  );
}
