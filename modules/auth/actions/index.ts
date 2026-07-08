"use server";

import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";

export const logout = async () => {
  await signOut();
};


export const getUserById = async(id:string)=>{
    try {
         const user =  await db.user.findUnique({
            where:{id},
            include:{
                accounts:true
            }
         })
         return user
    } catch (error) {
        console.log(error)
        return null
    }
}

export const getAccountByUserId= async(userId:string)=>{
     
     try {
        const account = await db.account.findFirst({
            where:{
                userId
            }
        })
        return account
     } catch (error) {
        return null
     }
}

export const currentUser = async()=>{
    const user= await auth();
    return user?.user;
}