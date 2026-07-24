import './globals.css';

export const metadata = {
  title: 'EduWatch AI — Academic Session Monitoring',
  description: 'AI-powered SaaS platform for monitoring academic sessions in Tanzanian educational institutions. Real-time tracking, venue verification, and intelligent alerts.',
  keywords: 'education, monitoring, AI, Tanzania, academic, sessions, SaaS',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.svg" />
      </head>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
