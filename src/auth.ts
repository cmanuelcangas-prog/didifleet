import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ profile }) {
      const allowedEmails = (process.env.AUTH_ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
      return Boolean(profile?.email && allowedEmails.includes(profile.email.toLowerCase()));
    },
  },
});