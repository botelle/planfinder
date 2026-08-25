import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlanFinder — natural-language house-plan search",
  description:
    "Type how humans describe a house; get filtered, semantically-ranked plans with visible reasoning. A weekend demo by Justin Botelle.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
