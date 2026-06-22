import type { Metadata } from "next";
import { Cinzel, Montserrat, EB_Garamond } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["200", "300", "400", "700"],
  style: ["normal", "italic"],
});

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "The Forty-Eighth Hour — Official Trailer",
  description:
    "THE FORTY-EIGHTH HOUR — A cinematic action thriller by Ebay Esfahan. Official trailer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${cinzel.variable} ${montserrat.variable} ${ebGaramond.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
