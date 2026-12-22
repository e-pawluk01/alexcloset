import { cookies } from "next/headers";
import { COOKIE, isUnlocked } from "@/lib/auth";
import Game from "./game";

export default async function Home() {
  return <Game unlocked={await isUnlocked((await cookies()).get(COOKIE)?.value)} />;
}
