import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { apiFetch } from "@/lib/api";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const res = await apiFetch("/auth/login", {
          method: "POST",
          body: JSON.stringify({ username: credentials?.username, password: credentials?.password }),
          cache: "no-store",
        });
        if (res.status === 401) return null;
        if (!res.ok) throw new Error("Login service is not available");
        const { accessToken, user } = await res.json();
        return { id: String(user.id), name: user.username, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    // Runs at login. The access token stays in the encrypted, httpOnly cookie.
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // Only the role is exposed to the browser, not the access token.
    session({ session, token }) {
      session.user.role = token.role;
      return session;
    },
  },
};
