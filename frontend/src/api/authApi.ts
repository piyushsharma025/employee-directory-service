import { apiRequest, extractTokens, setAuthTokens } from "./client";
import type { AuthTokens, LoginCredentials } from "../types/employee";

export async function loginUser(
  credentials: LoginCredentials
): Promise<AuthTokens> {
  const identifier = credentials.usernameOrEmail.trim();
  const raw = await apiRequest<unknown>("/auth/login", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify({
      username: identifier,
      email: identifier,
      password: credentials.password,
    }),
  });

  const tokens = extractTokens(raw);
  if (!tokens) {
    throw new Error(
      "Login succeeded, but no access token was found in the backend response."
    );
  }

  setAuthTokens(tokens);
  return tokens;
}
