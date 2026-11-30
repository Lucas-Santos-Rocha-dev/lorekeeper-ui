import { cookies } from "next/headers";

const ACCESS_COOKIE = "lorekepper_access";
const REFRESH_COOKIE = "lorekepper_refresh";

const ACCESS_MAX_AGE = 15 * 60;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function setAuthCookies(
  access: string,
  refresh: string,
): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(ACCESS_COOKIE, access, {
    ...cookieOptions,
    maxAge: ACCESS_MAX_AGE,
  });

  cookieStore.set(REFRESH_COOKIE, refresh, {
    ...cookieOptions,
    maxAge: REFRESH_MAX_AGE,
  });
}

export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.delete(ACCESS_COOKIE);
  cookieStore.delete(REFRESH_COOKIE);
}

export async function getAuthCookies(): Promise<{
  access: string | undefined;
  refresh: string | undefined;
}> {
  const cookieStore = await cookies();

  return {
    access: cookieStore.get(ACCESS_COOKIE)?.value,
    refresh: cookieStore.get(REFRESH_COOKIE)?.value,
  };
}
