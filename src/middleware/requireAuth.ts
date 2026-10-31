import type { Request, Response, NextFunction } from 'express'

export function requireAuth(
    req:Request, 
    res:Response, 
    next:NextFunction
) {

    if (req.session.userId === undefined) {
        res.status(401).json({message: 'Login to access the cart'})
        return
    }

    next()
}