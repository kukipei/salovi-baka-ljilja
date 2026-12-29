import "@/app/_styles/globals.css";

import { Roboto } from "next/font/google";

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

// Only what every page shares. The shop header is in app/(shop)/layout.tsx and
// the admin sidebar in app/admin/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body
        className={`flex flex-col min-h-scree antialiased ${roboto.className}`}
      >
        {children}
      </body>
    </html>
  );
}
