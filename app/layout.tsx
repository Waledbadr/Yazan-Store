import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
    title: "متجر يزن - تعلم التجارة الإلكترونية",
    description: "متجر إلكتروني تعليمي للأطفال",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="ar" dir="rtl">
            <body className="antialiased">
                {children}
            </body>
        </html>
    );
}
