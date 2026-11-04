import { cookies } from "next/headers";
import { COOKIE, isUnlocked } from "@/lib/auth";
import TitleScreen from "./title-screen";

export default async function Home() {
  const unlocked = await isUnlocked((await cookies()).get(COOKIE)?.value);
  return <TitleScreen unlocked={unlocked} />;
}
