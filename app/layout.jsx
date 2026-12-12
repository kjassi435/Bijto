import "../css/style.css";
import "./panels.css";

export const metadata = {
  metadataBase: new URL("https://www.bijto.com"),
  title: "BIJTO — Find Best Home Tutors, Trainers & Institutes Near You",
  description: "Find verified home tutors at your doorstep across Delhi NCR. Free demo class for students. Simple ₹99/month subscription for tutors.",
  icons: {
    icon: [
      { url: "/images/favicon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/images/favicon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/images/apple-touch-icon.png",
  },
  openGraph: {
    siteName: "BIJTO",
    locale: "en_IN",
    type: "website",
    images: ["/images/og-image.png"],
  },
};

export const viewport = { themeColor: "#E02234" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
