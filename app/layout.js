import "./globals.css";

export const metadata = {
  title: "Hate Shield — Research Data Collection",
  description:
    "Help us build a safer social media experience. Contribute anonymous comments for academic hate speech detection research at COMSATS University Islamabad.",
  keywords: [
    "Hate Shield",
    "hate speech detection",
    "Roman Urdu",
    "research",
    "COMSATS",
    "data collection",
  ],
  authors: [{ name: "Hate Shield Research Team" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
