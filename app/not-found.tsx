import type { Metadata } from "next";
import { NotFoundStage } from "@/components/NotFoundStage";

export const metadata: Metadata = {
  title: "404 · Page not found | Deepesh Gupta",
  description: "The requested route could not be found on Deepesh Gupta's portfolio.",
};

export default function NotFoundPage() {
  return <NotFoundStage />;
}
