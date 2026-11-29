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
  return (
    <main>
      <p>{session.user.name}さん、ログイン中</p>
      <form action={clockIn}>
        <button>出勤</button>
      </form>
    </main>
  );
}
