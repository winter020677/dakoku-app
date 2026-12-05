import { createTemplate, deleteTemplate, updateTemplate } from "@/app/action";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { templates } from "@/db/schema";

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return <p>ログインしてね</p>;

  const list = await db
    .select()
    .from(templates)
    .where(eq(templates.userId, session.user.id));
  const isFull = list.length >= 3;

  return (
    <main>
      <h1>テンプレート</h1>
      {error === "time" && <p>退勤時刻は、出勤時刻より後にしてね</p>}
      {error === "limit" && <p>入れ替えるテンプレートを選んでね</p>}
      <ul>
        {list.map((t) => (
          <li key={t.id}>
            <form action={updateTemplate}>
              <input type="hidden" name="id" value={t.id} />
              <input name="name" defaultValue={t.name} />
              <input name="startTime" type="time" defaultValue={t.startTime.slice(0, 5)} required />
              <input name="endTime" type="time" defaultValue={t.endTime.slice(0, 5)} required />
              <input name="breakMinutes" type="number" min={0} defaultValue={t.breakMinutes} required />
              <button>保存</button>
            </form>
            <form action={deleteTemplate}>
              <input type="hidden" name="id" value={t.id} />
              <button>削除</button>
            </form>
          </li>
        ))}
      </ul>
      <form action={createTemplate}>
        {isFull && (
          <p>
            テンプレートは3つまでだよ。入れ替えるものを選んでね：
            <select name="replaceId" required>
              {list.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </p>
        )}
        <input name="name" placeholder="名前" />
        <input name="startTime" type="time" required />
        <input name="endTime" type="time" required />
        <input name="breakMinutes" type="number" min={0} defaultValue={60} required />
        <button type="submit">{isFull ? "入れ替えて登録" : "登録"}</button>
      </form>
    </main>
  );
}
