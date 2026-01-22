import { ReactNode } from 'react';

export default function MiniAppsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="container mx-auto py-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {children}
      </div>
    </div>
  );
}