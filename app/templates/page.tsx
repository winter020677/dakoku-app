import { createTemplate, deleteTemplate } from "@/app/action";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { templates } from "@/db/schema";

export default async function TemplatesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return <p>ログインしてね</p>;

  const list = await db
    .select()
    .from(templates)
    .where(eq(templates.userId, session.user.id));

  return (
    <main>
      <h1>テンプレート</h1>
      <ul>
        {list.map((t) => (
          <li key={t.id}>
            {t.name} {t.startTime}〜{t.endTime} 休憩{t.breakMinutes}分
            <form action={deleteTemplate}>
            <input type="hidden" name="id" value={t.id} />
            <button>削除</button>
            </form>
          </li>
        ))}
      </ul>
      <form action={createTemplate}>
        <input name="name" placeholder="名前" />
        <input name="startTime" type="time" required />
        <input name="endTime" type="time" required />
        <input name="breakMinutes" type="number" min={0} defaultValue={60} required />
        <button type="submit">登録</button>
      </form>
    </main>
  );
}
