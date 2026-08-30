import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  if (await isAdmin()) {
    redirect("/admin");
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-lg flex-col justify-center px-6 py-24">
      <h1 className="mb-2 text-3xl font-semibold tracking-tight">Sign in to upload</h1>
      <p className="mb-8 text-zinc-400">
        Anyone with a share link can watch. Only you can add videos.
      </p>
      <LoginForm />
    </main>
  );
}
