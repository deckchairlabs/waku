import type { ReactNode } from 'react';
import { Link } from 'waku';

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link>
        {' | '}
        <Link to="/dynamic">Dynamic</Link>
      </nav>
      <main>{children}</main>
    </div>
  );
}
