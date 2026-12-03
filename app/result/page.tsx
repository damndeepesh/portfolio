import type { Metadata } from "next";
import ResultAccessClient from "./result-access-client";

export const metadata: Metadata = {
  title: "Academic Result",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResultPage() {
  return <ResultAccessClient />;
}
