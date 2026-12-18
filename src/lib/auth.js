import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { client, db } from "@/lib/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { isStrongPassword } from "@/lib/validators";

const googleEnabled =
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
    database: mongodbAdapter(db, { client }),

    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
        requireEmailVerification: false,
    },

    socialProviders: googleEnabled
        ? {
            google: {
                clientId: process.env.GOOGLE_CLIENT_ID,
                clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
        }
        : {},

    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "buyer",
                input: false,
            },
            status: {
                type: "string",
                required: false,
                defaultValue: "active",
                input: false,
            },
            phone: { type: "string", required: false },
            bio: { type: "string", required: false },
        },
    },

    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            if (
                ctx.path === "/sign-up/email" &&
                !isStrongPassword(ctx.body?.password)
            ) {
                throw new APIError("BAD_REQUEST", {
                    message:
                        "Password must contain an uppercase letter, a lowercase letter and at least 6 characters.",
                });
            }
        }),
    },

    databaseHooks: {
        session: {
            create: {
                before: async (session, ctx) => {
                    const user = await ctx?.context.internalAdapter.findUserById(
                        session.userId
                    );

                    if (user?.status === "blocked") {
                        throw new APIError("FORBIDDEN", {
                            message: "Your account has been blocked. Please contact support.",
                        });
                    }
                },
            },
        },
    },

    session: {
        expiresIn: 60 * 60 * 24 * 7,
        updateAge: 60 * 60 * 24,
    },

    plugins: [
        jwt({
            jwt: {
                expirationTime: "15m",
                definePayload: ({ user }) => ({
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    status: user.status,
                }),
            },
        }),
        nextCookies(),
    ],
});