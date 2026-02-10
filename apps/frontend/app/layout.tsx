import "./globals.css";
import TopNav from "@/components/TopNav";
import { Lato } from "next/font/google";

const lato = Lato({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-lato",
  display: "swap",
});

export const metadata = {
  title: "Swades Support AI",
  description: "Multi-agent support system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={lato.variable}>
      <body className="min-h-screen main-scrollbar text-white">
        <TopNav />
        {children}
      </body>
    </html>
  );
}
