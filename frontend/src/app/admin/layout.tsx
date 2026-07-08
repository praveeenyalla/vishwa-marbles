'use strict';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Vishwa Marbles | Admin Dashboard Portal',
  description: 'Secure management portal for Vishwa Marbles website catalogs, products, enquiries, and settings.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-jet-black text-marble-white">
      {children}
    </div>
  );
}
