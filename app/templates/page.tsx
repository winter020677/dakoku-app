import { createTemplate } from "@/app/action";

export default function TemplatesPage() {
  return (
    <main>
      <h1>テンプレート</h1>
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
