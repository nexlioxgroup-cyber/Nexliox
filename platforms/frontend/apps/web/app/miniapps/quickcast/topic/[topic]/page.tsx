import React from 'react';

export default function TopicPage({ params }: { params: { topic: string } }) {
  return (
    <div data-testid="quickcast-topic" className="p-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Topic: {params.topic}</h1>
      <div className="border rounded p-4 bg-white">Content for topic {params.topic}</div>
    </div>
  );
}
