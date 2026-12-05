import type { Metadata } from "next";
import ResultAccessClient from "./result-access-client";

export const metadata: Metadata = {
  title: "Academic Result | Deepesh Gupta",
  description: "B.Tech Computer Science & Engineering academic result dashboard for Deepesh Gupta.",
  robots: { index: false, follow: false },
};

export default function ResultPage() {
  return <ResultAccessClient />;
}
