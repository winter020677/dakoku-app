import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { templates } from "@/db/schema";

export default async function SchedulesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return <p>ログインしてね</p>;

  const list = await db
    .select()
    .from(templates)
    .where(eq(templates.userId, session.user.id));

  // 来月の年と月を出す
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  const [y, m] = today.split("-").map(Number);
  const year = m === 12 ? y + 1 : y;
  const month = m === 12 ? 1 : m + 1;

  // 来月の日付を全部つくる（"2027-01-01" 〜 "2027-01-31"）
  const days = new Date(year, month, 0).getDate();
  const dates = Array.from({ length: days }, (_, i) =>
    `${year}-${String(month).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`,
  );

  return (
    <main>
      <h1>{year}年{month}月の予定</h1>
      <ul>
        {dates.map((d) => (
          <li key={d}>
            {d.slice(5)}（{"日月火水木金土"[new Date(d).getUTCDay()]}）
            <select name={d}>
              <option value="">休み</option>
              {list.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}（{t.startTime.slice(0, 5)}〜{t.endTime.slice(0, 5)}）
                </option>
              ))}
            </select>
          </li>
        ))}
      </ul>
    </main>
  );
}
