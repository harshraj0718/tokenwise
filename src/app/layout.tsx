import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Tokenwise — LLM cost optimizer",description:"Find the model and pricing levers that fit your workload. Free, fast, and transparent."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
