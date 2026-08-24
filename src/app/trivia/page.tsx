import { getCurrentSession } from "@/src/lib/auth";
import { getDailyStreak } from "@/src/lib/helpers/get-daily-streak";
import { WelcomeScreen } from "./_components/welcome-screen";

export default async function Page() {
  const session = await getCurrentSession();
  const userRole = session?.user?.role;
  const streak = session?.user?.id
    ? await getDailyStreak(session.user.id)
    : 0;

  return <WelcomeScreen isAdmin={userRole === "ADMIN"} streak={streak} />;
}
