import type { Metadata } from "next";
import { AuthGate } from "@/components/auth-gate";
import { LoginRedirect } from "./login-redirect";

export const metadata: Metadata = { title: "ログイン・新規登録 | かんじょうにっき" };

export default function LoginPage() {
  return (
    <AuthGate>
      <LoginRedirect />
    </AuthGate>
  );
}
