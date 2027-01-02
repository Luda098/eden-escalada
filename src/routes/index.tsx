import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/eden/game";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <Game />;
}
