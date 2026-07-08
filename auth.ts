import NextAuth from "next-auth";
import {PrismaAdapter} from "@auth/prisma-adapter"
import authConfig from "./auth.config";
import { db } from "./lib/db";

export const { handlers, signIn, signOut, auth } = NextAuth({
  debug: true,
  session: { strategy: "jwt" },
  callbacks:{

    async signIn({user,account}){
      try {
        console.log("NextAuth signIn callback triggered for provider:", account?.provider);
        if(!user || !account) {
          console.warn("signIn callback aborted: user or account is missing", { user, account });
          return false;
        }
        if (!user.email) {
          console.warn("signIn callback aborted: user.email is missing from OAuth provider");
          return false;
        }

        const existingUser = await db.user.findUnique({
          where:{email:user.email}
        })

        if(!existingUser){
           console.log("Creating new user with email:", user.email);
           const newUser = await db.user.create({
            data:{
              email: user.email,
              name:user.name,
              image:user.image,

              accounts:{

                create:{
                  type:account.type,
                  provider: account.provider,
                  providerAccountId: account.providerAccountId,
                  refresh_token: account.refresh_token,
                  expires_at:account.expires_at,
                  token_type: account.token_type,
                  scope:account.scope,
                  id_token:account.id_token,
                  session_state:account.session_state,

                },
              },
            }
           });
        }
        else{
          console.log("Existing user found for email:", user.email);
          const existingAccount = await db.account.findUnique({
            where:{
              provider_providerAccountId:{
                provider:account.provider,
                providerAccountId:account.providerAccountId,
              },
            },
          });

          if(!existingAccount){
            console.log("Creating new account link for existing user");
            await db.account.create({
              data: {
                userId: existingUser.id,
                type: account.type,
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                refresh_token: account.refresh_token,
                access_token: account.access_token,
                expires_at: account.expires_at,
                token_type: account.token_type,
                scope: account.scope,
                id_token: account.id_token,
                session_state: account.session_state,
              },
            });
          }
        }
        console.log("signIn callback succeeded for:", user.email);
        return true;
      } catch (error) {
        console.error("Detailed error in NextAuth signIn callback:", error);
        return false;
      }
    },
    async jwt({token}){
      if(!token.sub) return token;

      const existingUser = await db.user.findUnique({
        where:{id: token.sub}
      });
      if(!existingUser) return token;

      token.name =existingUser.name;
      token.email = existingUser.email;
      token.role=existingUser.role;

      return token

    },

    async session({session,token}){
          if(token.sub && session.user){
             session.user.id = token.sub
          }
          if(token.role && session.user){
            session.user.role=token.role
          }
          return session;
    }

  },
  secret:process.env.AUTH_SECRET,
  adapter:PrismaAdapter(db),
  ...authConfig
});