import "./globals.css";

export const metadata = {
  title: "Netflix Content Analytics",
  description: "Data analytics project on the Netflix Movies and TV Shows dataset",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}