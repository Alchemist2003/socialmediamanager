
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb-client";
import { ObjectId } from "mongodb";

function normalizeEmail(rawEmail) {
  if (!rawEmail) return "";
  const lower = String(rawEmail).trim().toLowerCase();
  const [local, domain] = lower.split("@");
  if (!domain) return lower;
  if (domain === "gmail.com" || domain === "googlemail.com") {
    const noPlus = local.split("+")[0];
    const noDots = noPlus.replace(/\./g, "");
    return `${noDots}@gmail.com`;
  }
  return lower;
}
import User from "@/models/User";
import { connectDB } from "@/lib/db";
import bcrypt from "bcryptjs";

// Ensure MongoDB is connected before auth
connectDB();

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const user = await User.findOne({ email: credentials.email });
        if (!user) throw new Error("No user found");

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) throw new Error("Invalid password");

        return { id: user._id.toString(), name: user.name, email: user.email };
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      // Map profile to ensure emailVerified is set so linking by email is allowed
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name,
          email: profile.email?.toLowerCase() ?? null,
          image: profile.picture ?? null,
          emailVerified: profile.email_verified ? new Date() : null,
        };
      },
      // Allow users who registered via credentials to sign in with Google
      // by linking accounts based on matching email.
      allowDangerousEmailAccountLinking: true,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
    // Keep users signed in longer and avoid frequent refresh churn
    maxAge: 30 * 24 * 60 * 60, // 30 days
    updateAge: 24 * 60 * 60, // refresh JWT once per day
  },
  debug: false,
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    // Proactively link Google accounts to existing users with the same email
    async signIn({ user, account, profile }) {
      if (account?.provider === "google") {
        const email = normalizeEmail(profile?.email || user?.email);
        if (!email) return true;
        try {
          const dbClient = await clientPromise;
          const db = dbClient.db();
          const usersCol = db.collection("users");
          const accountsCol = db.collection("accounts");

          const existingUser = await usersCol.findOne({ email });
          if (existingUser) {
            // Force this OAuth account to link to the existing user
            user.id = existingUser._id.toString();
            await accountsCol.updateOne(
              { provider: "google", providerAccountId: account.providerAccountId },
              {
                $set: {
                  userId: new ObjectId(existingUser._id),
                  provider: "google",
                  providerAccountId: account.providerAccountId,
                  type: account.type,
                  refresh_token: account.refresh_token ?? null,
                  access_token: account.access_token ?? null,
                  expires_at: account.expires_at ?? null,
                  token_type: account.token_type ?? null,
                  scope: account.scope ?? null,
                  id_token: account.id_token ?? null,
                  session_state: account.session_state ?? null,
                },
              },
              { upsert: true }
            );
          }
        } catch (e) {
          console.error("signIn linking error", e);
        }
      }
      return true;
    },
    // Store user id in JWT
    async jwt({ token, user }) {
      if (user && user.id) {
        token.id = user.id;
      }
      if (!token.id && token.sub) {
        token.id = token.sub;
      }
      return token;
    },
    // Add id to session.user
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
    async redirect({ url, baseUrl }) {
      // Always send users to dashboard after successful sign in
      if (url.startsWith("/")) return `${baseUrl}/dashboard`;
      if (new URL(url).origin === baseUrl) return url;
      return baseUrl;
    },
  },
  pages: {
    signIn: "/auth/signin",
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };