import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { WorkspaceShell } from "@/components/workspace-shell";
import { Onboarding } from "@/components/onboarding";
import { Tutorial } from "@/components/tutorial";

export const metadata: Metadata = {
  title: "Dropzone — Shared class workspace",
  description: "A shared academic workspace for your class.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <WorkspaceShell>{children}</WorkspaceShell>
        <Onboarding />
        <Tutorial />
      </body>
    </html>
  );
}
