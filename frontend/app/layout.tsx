import { createRoot } from 'react-dom/client';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link href="/styles/globals.css" rel="stylesheet" />
      </head>
      <body className="font-sans bg-gray-50 min-h-screen">
        <h1 className="text-2xl font-bold text-center py-4">Smart Task Tracker</h1>
        {children}
      </body>
    </html>
  );
}