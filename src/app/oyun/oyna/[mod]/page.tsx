import { GameClient } from "@/components/oyun/GameClient";

export default function OynaPage({ params }: { params: { mod: string } }) {
  return <GameClient mod={params.mod} />;
}
