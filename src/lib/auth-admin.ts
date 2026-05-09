import { SignJWT, jwtVerify } from "jose";

const getSecret = () => {
  const s =
    process.env.ADMIN_JWT_SECRET ||
    (process.env.NODE_ENV !== "production"
      ? "dev-admin-jwt-secret-min-32-chars!!"
      : "");
  if (!s || s.length < 16) {
    throw new Error("ADMIN_JWT_SECRET debe tener al menos 16 caracteres");
  }
  return new TextEncoder().encode(s);
};

export async function signAdminToken(adminId: string): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(adminId)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getSecret());
}

export async function verifyAdminToken(token: string): Promise<{ sub: string }> {
  const { payload } = await jwtVerify(token, getSecret());
  const sub = payload.sub;
  if (!sub || typeof sub !== "string") throw new Error("Token inválido");
  return { sub };
}
