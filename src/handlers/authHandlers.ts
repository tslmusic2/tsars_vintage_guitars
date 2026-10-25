import bcrypt from 'bcryptjs'
import type { Request, Response } from 'express'
import session from 'express-session'
import { db } from '../data/database.ts'
import { validateReqBody } from '../middleware/validateReqBody.ts'
import validator from 'validator'


export async function registerUser(req:Request, res:Response):Promise<void> {

    const body: unknown = req.body

    if (!validateReqBody(body)) {
        res.status(400).json({message: 'Request must be a valid JSON object'})
        return
    }

    const { email, password} = body


    const allowedFields = ['email', 'password']
    for (const field of Object.keys(body)) {
        if (!allowedFields.includes(field)) {
            res.status(400).json({message: `${field} is not an allowed field`})
            return
        }
    }
   
    if (typeof email !== 'string' || typeof password !== 'string') {
        res.status(400).json({message: 'email and passwords are required strings'})
            return
    }

    const normalizedEmail = email.trim().toLowerCase()
    
//---------------------------------

    //validate email
    if (!validator.isEmail(normalizedEmail)) {
        res.status(400).json({message: 'Email must be a valid email address'})
        return
    } 


    if (
        password.length < 8 || 
        password.length > 70 ||
        bcrypt.truncates(password)
    ) {
        res.status(400).json({message: 'Password must be 8-70 characters and no more than 72 UTF-8 bytes'})
        return
    }
    

    try {
        //create userhash
        const hashedPassword = await bcrypt.hash(password, 10)


        //create new user
        await db.run(`
            INSERT INTO users (
                email, password_hash
            ) VALUES (?, ?);
            `, [normalizedEmail, hashedPassword])




        res.status(201).json({message: 'user created successfully', userEmail: normalizedEmail})
        return


    } catch (err) {

        //If UNIQUE CONSTRAINT is violated for duplicate email
        if (
            err instanceof Error &&
            'code' in err &&
            err.code === 'SQLITE_CONSTRAINT' &&
            err.message.includes('UNIQUE constraint failed: users.email')
        ) {
            res.status(409).json({
                message: 'Email already registered'
            })
            return
        }

        console.error(err)
        res.status(500).json({message: 'Internal Server Error'})
        return
    }
}


//--------------LoginUser-------------------
export async function loginUser() {
    
}



//--------------LogoutUser-------------------
export async function logoutUser() {
    
}