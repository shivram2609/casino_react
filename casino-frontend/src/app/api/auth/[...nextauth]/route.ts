import { authOptions } from "@/auth"
import NextAuth from "next-auth"

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }

// import NextAuth from "next-auth";
// import CredentialsProvider from "next-auth/providers/credentials";
// import axios from "axios";

// const API_URL = process.env.NEXT_PUBLIC_API_URL;

// export const authOptions = {
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",
//       credentials: {
//         email: { label: "Email", type: "email", placeholder: "test@example.com" },
//         password: { label: "Password", type: "password" },
//       },
//       async authorize(credentials) {
//         try {
//           const res = await axios.post(`${API_URL}/auth/login`, {
//             email: credentials?.email,
//             password: credentials?.password,
//           });

//           const { token, user, expiresAt, message } = res.data;

//           if (token && user) {
//             return {
//               id: user.id,
//               name: user.name,
//               email: user.email,
//               balance: user.balance,
//               accessToken: token,
//               expiresAt, // Store exact expiry timestamp in milliseconds
//               message: message || "Login successful!",
//             };
//           }
//           return null;

//         } catch (error) {
//           const errorMessage = (error as any).response?.data?.message || "Login failed!";
//           throw new Error(errorMessage);
//         }
//       },
//     }),
//   ],
//   callbacks: {
//     async jwt({ token, user }: { token: any, user?: any }) {
//       if (user) {
//         token.accessToken = user.accessToken;
//         token.expiresAt = user.expiresAt; // Store expiry time
//         token.user = user;
//         token.message = user.message;
//       }

//       if (Date.now() >= token.expiresAt) {
//         console.log("Token expired. Logging out...");
//         return null; // Clear token when expired
//       }

//       return token;
//     },

//     async session({ session, token }: { session: any, token: any }) {
//       if (!token.accessToken || Date.now() >= token.expiresAt) {
//         return null; // Expire session when token expires
//       }
  
//       session.accessToken = token.accessToken;
//       session.expires = token.expiresAt; // Move expiresAt to top-level
//       session.user = {
//         id: token.user.id,
//         name: token.user.name,
//         email: token.user.email,
//         balance: token.user.balance,
//       }; // Remove duplicate accessToken inside user
  
//       return session;
//     },
//   },
//   secret: process.env.NEXTAUTH_SECRET,
// };

// const handler = NextAuth(authOptions);
// export { handler as GET, handler as POST };
