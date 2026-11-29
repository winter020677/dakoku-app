import { db } from "@/db";
import { attendances } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import LoginButton from "./login-button";
import { clockIn } from "./action";

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <main>
        <LoginButton />
      </main>
    );
  }
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Tokyo",
  });
  const [row] = await db
    .select()
    .from(attendances)
    .where(
      and(eq(attendances.userId, session.user.id), eq(attendances.date, today)),
    );
  return (
    <main>
      <p>{session.user.name}さん、ログイン中</p>
      {row ? (
        <p>
          今日は{" "}
          {row.clockIn.toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo" })}{" "}
          に出勤済みだよ
        </p>
      ) : (
        <form action={clockIn}>
          <button>出勤</button>
        </form>
      )}
    </main>
  );
}
