"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { attendances, templates } from "@/db/schema";

export async function clockIn() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("ログインしてね");

  const now = new Date();
  await db
    .insert(attendances)
    .values({
      userId: session.user.id,
      date: now.toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" }),
      clockIn: now,
    })
    .onConflictDoNothing();
  revalidatePath("/");
}

export async function createTemplate(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("ログインしてね");

  const startTime = String(formData.get("startTime"));
  const endTime = String(formData.get("endTime"));
  if (endTime <= startTime) {
    redirect("/templates?error=time");
  }

  const list = await db
    .select()
    .from(templates)
    .where(eq(templates.userId, session.user.id));

  if (list.length >= 3) {
    const replaceId = Number(formData.get("replaceId"));
    if (!list.some((t) => t.id === replaceId)) {
      redirect("/templates?error=limit");
    }
    await db
      .delete(templates)
      .where(and(eq(templates.id, replaceId), eq(templates.userId, session.user.id)));
  }

  let name = String(formData.get("name")).trim();
  if (name === "") {
    name = `テンプレート${list.length + 1}`;
  }

  await db.insert(templates).values({
    userId: session.user.id,
    name,
    startTime,
    endTime,
    breakMinutes: Number(formData.get("breakMinutes")),
  });
  revalidatePath("/templates");
  redirect("/templates");
}

export async function deleteTemplate(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("ログインしてね");

  const id = Number(formData.get("id"));
  await db
    .delete(templates)
    .where(and(eq(templates.id, id), eq(templates.userId, session.user.id)));
  revalidatePath("/templates");
}

export async function updateTemplate(formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("ログインしてね");

  const startTime = String(formData.get("startTime"));
  const endTime = String(formData.get("endTime"));
  if (endTime <= startTime) {
    redirect("/templates?error=time");
  }

  const id = Number(formData.get("id"));
  await db
    .update(templates)
    .set({
      name: String(formData.get("name")),
      startTime,
      endTime,
      breakMinutes: Number(formData.get("breakMinutes")),
    })
    .where(and(eq(templates.id, id), eq(templates.userId, session.user.id)));
  revalidatePath("/templates");
  redirect("/templates");
}
