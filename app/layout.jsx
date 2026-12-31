import "./style.css";

const title = "Happy New Year 2027! ✨ A card from Niell";
const description =
  "Join me for a midnight hike, fireworks at the summit, and a little wish for your year ahead.";
const image = {
  url: "/niell-2027-share.jpg",
  width: 1200,
  height: 630,
  alt: "Niell jumping for joy under fireworks on a snowy mountain. Happy New Year 2027!",
};
export const metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "https://niel-midnight-mountain.magnetichatch128.chatgpt.site",
  ),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Midnight on the Mountain",
    type: "website",
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
