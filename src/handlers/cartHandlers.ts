import { db } from '../data/database.ts'
import type { Product, CartItems } from '../types/types.ts'
import type { Request, Response } from 'express'
import { validateReqBody } from '../middleware/validateReqBody.ts'
import { isPositiveInteger } from '../middleware/isPositiveInteger.ts'


export async function getCart(req:Request, res:Response):Promise<void> {

    const userId = req.session.userId

    if (userId === undefined) {
        res.status(401).json({ message: 'You must be logged in' })
        return
    }

    try {

       const cartItems = await db.all<CartItems>(`
        SELECT P.id AS productId, P.brand, P.model, P.price, p.year, ci.quantity 
        FROM products P
        JOIN cart_items ci ON p.id = ci.product_id 
        WHERE ci.user_id = ?
        `, [userId]) 

        res.json({items: cartItems })

    } catch(err) {
        console.error(err)
        res.status(500).json({message: 'Internal Server Error'})
        return
    }

}




export async function addToCart(req:Request, res:Response):Promise<void> {


    if (!validateReqBody(req.body)) {
        res.status(400).json({message: 'Request must be a valid JSON object'})
        return
    }

    const userId = req.session.userId

    if (userId === undefined) {
        res.status(401).json({ message: 'You must be logged in' })
        return
    }
 

    const {productId, quantity } = req.body

    const allowedFields = [ 'productId', 'quantity']

    for (const field of Object.keys(req.body)) {
        if (!allowedFields.includes(field)) {
            res.status(400).json({ message: `${field} is not an allowed field` })
            return
        }
    }


    // productId: number,
    if (!isPositiveInteger(productId)) {
        res.status(401).json({ message: 'Product id must be a positive integer' })
        return
    }

    //quantity
    if (!isPositiveInteger(quantity)) {
        res.status(401).json({ message: 'Quantity id must be a positive integer' })
        return
    }


    try {

        //check we have enough in inventory to add
        const product = await db.get<{id:number}>(`
            SELECT id FROM products
            WHERE id = ?;
            `, [productId])

        if (!product) {
            res.status(404).json({message: 'Product not found'})
            return
        }



        const result = await db.get<{quantity:number}>(`
            INSERT INTO cart_items (user_id, product_id, quantity)
            SELECT ?, p.id, ?
            FROM products AS p
            WHERE p.id = ? AND p.quantity >= ?

            ON CONFLICT(user_id, product_id)
            DO UPDATE SET
                quantity = cart_items.quantity + excluded.quantity

            WHERE cart_items.quantity + excluded.quantity <= (
                SELECT quantity
                FROM products
                WHERE id = excluded.product_id
            )

            RETURNING quantity;
        `, [userId, quantity, productId, quantity])

        if (!result) {
            res.status(409).json({message: 'Insufficient stock'})
            return
        }


        res.status(200).json({message: 'item successfully added to cart', items: {productId, quantity: result.quantity}})  
        return
    
        
    } catch(err) {
        console.error(err)
        res.status(500).json({message: 'Internal Server Error'})
        return
    }

}



export async function updateCart(req:Request, res:Response):Promise<void> {

    const body:unknown = req.body
    if (!validateReqBody(body)) {
        res.status(400).json({message: 'Request must be a valid JSON object'})  
        return
    }

    const userId = req.session.userId

    if (userId === undefined) {
        res.status(401).json({ message: 'You must be logged in' })
        return
    }


    const productId = Number(req.params.productId)
    const { quantity } = body


    const allowedFields = ['quantity']

    for (const field of Object.keys(body)) {
        if (!allowedFields.includes(field)) {
            res.status(400).json({ message: `${field} is not an allowed field` })
            return
        }
    }

    if (!isPositiveInteger(productId)) {
        res.status(400).json({ message: 'Product id must be a positive integer' })
        return
    }


    if (!isPositiveInteger(quantity)) {
        res.status(400).json({ message: 'Quantity must be a positive integer' })
        return
    }

    


    
    try {

        const updatedCart = await db.get<{quantity:number}>(`
            UPDATE cart_items
            SET quantity = ?
            WHERE user_id = ?
            AND product_id = ?
            AND ? <= (
                SELECT quantity FROM products
                WHERE id = cart_items.product_id
            )
            RETURNING quantity;
            `, [quantity, userId, productId, quantity])



        if (!updatedCart) {
            const cartItems = await db.get(`
                SELECT product_id FROM cart_items
                WHERE user_id = ?
                AND product_id = ?
                `, [userId, productId])

            if (!cartItems) {
                res.status(404).json({ message: 'Cart item not found' })
                return
            }

            res.status(409).json({ message: 'Insufficient Stock' })
            return
        } 
        

        res.status(200).json({ 
            message: 'Cart updated successfully', 
            item: {productId, quantity: updatedCart.quantity} })

    } catch(err) {
        console.error(err)
        res.status(500).json({ message: 'Internal Server Error' })
        return
    }
}



export async function deleteFromCart(req:Request, res:Response): Promise<void> {

    const userId = req.session.userId

    if (userId === undefined) {
        res.status(401).json({ message: 'Login to access the cart' })
        return
    }

    const productId = Number(req.params.productId)

    if (!isPositiveInteger(productId)) {
        res.status(400).json({ message: 'Product id must be a positive integer' })
        return
    }


    try {
        const deletedItem = await db.run(`
            DELETE FROM cart_items
            WHERE user_id = ?
            AND product_id = ?
            `, [userId, productId])

        if (deletedItem.changes === 0) {
            res.status(404).json({ message: 'Product not in cart' })
            return
        }

        res.status(204).send()


    } catch(err) {
        console.error(err)
        res.status(500).json({ message: 'Internal Server Error' })
        return
    }
}
