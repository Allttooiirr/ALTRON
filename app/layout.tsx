import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ALTRON — Personal AI Operating System",
  description: "One intelligence. Every system. An experimental AI command environment."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
