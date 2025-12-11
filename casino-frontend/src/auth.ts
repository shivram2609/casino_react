import { AuthOptions, getServerSession } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const authOptions: AuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                phone: { label: "Phone Number", type: "text" },
                email: { label: "Email", type: "email" },
                passcode: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                try {
                    if (!credentials) {
                        throw new Error("Credentials are undefined");
                    }

                    let loginData;

                    // Determine if login is via phone or email
                    if (credentials.phone) {
                        loginData = { phone: credentials.phone, passcode: credentials.passcode };
                    } else if (credentials.email) {
                        loginData = { email: credentials.email, passcode: credentials.passcode };
                    } else {
                        throw new Error("Please provide either phone or email for login.");
                    }

                    // Send login request to the backend
                    const response = await axios.post(`${API_URL}/auth/login`, loginData, {
                        headers: {
                            'Content-Type': 'application/json',
                            'X-Forwarded-Proto': 'https',
                        },
                    });
            
                    console.log(response.data.success, "login response");

                    if (response.data.success) {
                        const { token, user, expiresAt, message } = response.data;

                        if (token && user) {
                            return {
                                id: user.id,
                                firstname: user.firstname,
                                lastname: user.lastname,
                                email: user.email || null,
                                balance: user.balance,
                                phone: user.phone || null,
                                accessToken: token,
                                expiresAt,
                                is_superuser:user.is_superuser,
                                message: message || "Login successful!",
                            };
                        }
                    }
                    return null;
                } catch (error) {
                    // if (axios.isAxiosError(error) && error.response) {
                    //     console.log(error.response.data);
                    // } else {
                    //     console.log("An unknown error occurred:", error);
                    // }
                    const errorMessage = (error as any).response?.data?.error || "Login failed!";
                    console.log(errorMessage,"jjjjj")
                    throw new Error(errorMessage);
                }
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }: { token: any, user?: any }) {
            if (user) {
                token.accessToken = user.accessToken;
                token.expiresAt = user.expiresAt;
                token.user = user;
                token.message = user.message;
            }

            if (Date.now() >= token.expiresAt) {
                console.log("Token expired. Logging out...");
                return null;
            }

            return token;
        },

        async session({ session, token }: { session: any, token: any }) {
            if (!token.accessToken || Date.now() >= token.expiresAt) {
                return null;
            }

            session.accessToken = token.accessToken;
            session.expires = token.expiresAt;
            session.user = {
                id: token.user.id,
                firstname: token.user.firstname,
                lastname: token.user.lastname,
                email: token.user.email || null,
                balance: token.user.balance,
                phone: token.user.phone || null,
                is_superuser:token.user.is_superuser
            };

            return session;
        },
    },
    secret: process.env.NEXTAUTH_SECRET,
    session: {
        strategy: "jwt",
    },
};

const getSession = () => getServerSession(authOptions);

export { authOptions, getSession };
