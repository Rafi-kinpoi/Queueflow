import { cookies } from "next/headers";

const demoModeCookie = "queueflow-demo-mode";

export async function isDemoModeEnabled() {
  const cookieStore = await cookies();

  return cookieStore.get(demoModeCookie)?.value === "on";
}
