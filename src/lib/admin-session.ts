import { cookies } from "next/headers";
import { verifyAdminToken } from "./auth-admin";

export async function getAdminSession(): Promise<{ sub: string } | null> {
  const token = (await cookies()).get("admin_token")?.value;
  if (!token) return null;
  try {
    return await verifyAdminToken(token);
  } catch {
    return null;
  }
}
