import React from 'react';

export default function ErrorPage() {
  return (
    <div data-testid="quickcast-error" className="p-4 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Error / Banned Account</h1>
      <div className="border rounded p-4 bg-white">This account is restricted or an error occurred.</div>
    </div>
  );
}
