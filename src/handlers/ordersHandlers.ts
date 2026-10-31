import { openDatabase } from '../data/database.ts'
import type { Request, Response } from 'express'
import type { CheckoutCartItem } from '../types/types.ts'

export async function postOrder(req:Request, res:Response):Promise<void> {

    const userId = req.session.userId
//Verify logged-in user
    if (userId === undefined) {
        res.status(401).json({message: 'Login to complete checkout'})
        return
    }


    //Open conection just for checkout
    const checkoutDb = await openDatabase()
    let transactionStarted = false
    
    try {

        
        await checkoutDb.exec('BEGIN IMMEDIATE')
        transactionStarted = true

//retrieve their cart
        const cartDetails = await checkoutDb.all<CheckoutCartItem[]>(`
            SELECT CI.product_id, CI.quantity AS cart_quantity, P.price, P.quantity AS product_quantity
            FROM cart_items CI
            JOIN products P ON CI.product_id = P.id
            WHERE user_id = ?;
            `, [userId, ])

        if (cartDetails.length === 0) {
            await checkoutDb.exec('ROLLBACK')
            transactionStarted = false
            res.status(409).json({message: 'Your cart is empty'})
            return
        }


//--------------------FINISH----
        //Check inventory for every cart item
        let orderTotal = 0

        for (const row of cartDetails) {
            if (row.cart_quantity > row.product_quantity) {
                await checkoutDb.exec('ROLLBACK')
                transactionStarted = false
                res.status(409).json({message: `${row.product_id} does not have enough in stock`})
                return
            }

            //Calculate total using database prices
            const itemTotal = row.cart_quantity * row.price
            orderTotal = orderTotal + itemTotal
        }

    

//Create an order in orders------
        const orderInsertResult = await checkoutDb.run(`
            INSERT INTO orders (user_id, order_total)
            VALUES (?, ?);
            `, [userId, orderTotal])

        if (orderInsertResult.lastID === undefined) {
            throw new Error('Failed to create order')
        }



//Save purchased products in order_items-------
        for (const row of cartDetails) {


            const itemTotal = row.cart_quantity * row.price
            
            await checkoutDb.run(`
                INSERT INTO order_items (order_id, product_id, quantity, item_total)
                VALUES (?, ?, ?, ?);
                `, [orderInsertResult.lastID, row.product_id, row.cart_quantity, itemTotal])


            //Deduct purchased quantities from products
            const stockUpdate = await checkoutDb.run(`
                UPDATE products
                SET quantity = quantity - ?
                WHERE id = ?
                AND quantity >= ?
                `, [row.cart_quantity, row.product_id, row.cart_quantity])

            if (stockUpdate.changes !== 1) {
                throw new Error(`Inventory update failed for product ${row.product_id}`)
            }

        }


        //Clear the customer's cart
        await checkoutDb.run(`
            DELETE FROM cart_items
            WHERE user_id = ?;
            `, [userId])


        //Commit transaction and return order confirmation 
        await checkoutDb.exec('COMMIT')
        transactionStarted = false

        res.status(201).json({
            message: 'Order created successfully', 
            orderId: orderInsertResult.lastID, 
            orderTotal: orderTotal
        })


    } catch(err) {
        if (transactionStarted) {
            try {
                await checkoutDb.exec('ROLLBACK')
                transactionStarted = false
            } catch(rollbackError) {
                console.error('Rollback failed:', rollbackError)
            }
        }

        console.error(err)

        res.status(500).json({
            message: 'Internal Server Error'
        })

    }finally {
        try {
            await checkoutDb.close()
        } catch (closeError) {
            console.error('Failed to close checkout database:', closeError)
        }
    }

}