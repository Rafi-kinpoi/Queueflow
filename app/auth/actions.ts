"use server";

import { redirect } from "next/navigation";
import {
  signInWithPassword,
  signOut,
  signUpWithPassword,
} from "@/lib/auth/server";
import { requireEmail, requireText } from "@/lib/security/validation";

export async function loginAction(formData: FormData) {
  const result = await signInWithPassword(
    requireEmail(formData.get("email")),
    requireText(formData.get("password"), "Password", 128),
  );

  if (!result.ok) {
    redirect(`/auth/login?error=${encodeURIComponent(result.message)}`);
  }

  redirect(result.redirectTo);
}

export async function signupAction(formData: FormData) {
  const result = await signUpWithPassword({
    email: requireEmail(formData.get("email")),
    fullName: requireText(formData.get("fullName"), "Full name", 120),
    password: requireText(formData.get("password"), "Password", 128),
    role: "customer",
  });

  if (!result.ok) {
    redirect(`/auth/signup?error=${encodeURIComponent(result.message)}`);
  }

  redirect(result.redirectTo);
}

export async function logoutAction() {
  await signOut();
}
