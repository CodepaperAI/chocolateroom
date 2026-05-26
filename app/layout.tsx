import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Chocolate Room Blog | Dessert Cafe Guides",
  description: "Read fresh dessert cafe, chocolate, coffee, pastry, franchise, and takeaway guides from The Chocolate Room Canada in Etobicoke.",
  metadataBase: new URL("https://thechocolateroom.ca"),
  alternates: {
    canonical: "/blog/"
  },
  openGraph: {
    title: "The Chocolate Room Blog",
    description: "Chocolate cafe stories, dessert guides, and local Etobicoke tips from The Chocolate Room Canada.",
    url: "/blog/",
    type: "website",
    images: [
      {
        url: "/wp-content/uploads/2024/09/thechocolateroom-logo.png",
        width: 500,
        height: 500,
        alt: "The Chocolate Room logo"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "The Chocolate Room Blog",
    description: "Chocolate cafe stories, dessert guides, and local Etobicoke tips from The Chocolate Room Canada."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
