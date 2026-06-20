"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

const demoModeCookie = "queueflow-demo-mode";

export async function toggleDemoModeAction(formData: FormData) {
  const enabled = formData.get("demoMode") === "on";
  const cookieStore = await cookies();

  if (enabled) {
    cookieStore.set(demoModeCookie, "on", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
  } else {
    cookieStore.delete(demoModeCookie);
  }

  revalidatePath("/");
  revalidatePath("/restaurants");
  revalidatePath("/reservations");
  revalidatePath("/staff");
}
