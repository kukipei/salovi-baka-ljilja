import "@/app/_styles/globals.css";

import { Roboto } from "next/font/google";
import Header from "@/app/_components/Header";

const roboto = Roboto({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: {
    template: "%s / Baka Ljiljini Salovi",
    default: "Baka Ljiljini Salovi",
  },
  description: "Baka Ljiljini Salovi is a website for Baka Ljiljini Salovi.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        className={`flex flex-col min-h-scree antialiased ${roboto.className}`}
      >
        <header>
          <Header />
        </header>
        <div className="flex-1 px-8 py-12">
          <main className="max-w-7xl mx-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
