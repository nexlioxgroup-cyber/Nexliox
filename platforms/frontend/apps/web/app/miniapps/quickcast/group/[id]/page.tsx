import React from 'react';

export default function GroupDMPage({ params }: { params: { id: string } }) {
  return (
    <div data-testid="quickcast-group-dm" className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Group DM: {params.id}</h1>
      <div className="border rounded p-4 bg-white">Group conversation placeholder.</div>
    </div>
  );
}
