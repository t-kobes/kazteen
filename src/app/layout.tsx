import type { Metadata, Viewport } from "next";
import { Sofia_Sans, Sofia_Sans_Condensed } from "next/font/google";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import "./globals.css";

const sofia = Sofia_Sans({
  variable: "--font-sofia",
  subsets: ["cyrillic", "cyrillic-ext", "latin"],
  display: "swap",
});

const sofiaCond = Sofia_Sans_Condensed({
  variable: "--font-sofia-cond",
  subsets: ["cyrillic", "cyrillic-ext", "latin"],
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://kazteen.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "KTC — куда ведёт твоя пара ЕНТ",
    template: "%s — KTC",
  },
  description:
    "Навигатор поступления для школьников Казахстана: тест интересов, схема профильных пар ЕНТ, калькулятор баллов и ИИ-наставник. Бесплатно и без регистрации.",
  applicationName: "KazTeenCommunity",
  keywords: ["ЕНТ", "профильные предметы", "профориентация", "поступление", "Казахстан", "грант", "KTC", "KazTeenCommunity"],
  openGraph: {
    type: "website",
    locale: "ru_KZ",
    siteName: "KazTeenCommunity",
  },
};

export const viewport: Viewport = {
  themeColor: "#f2f4f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={`${sofia.variable} ${sofiaCond.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-plate)] focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          К содержанию
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
