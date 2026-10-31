import express from 'express'
import session from 'express-session'
import cors from 'cors'
import { initializeDatabase } from './data/database.ts'
import { productsRouter } from './routers/productRoutes.ts'
import { authRouter } from './routers/authRoutes.ts'
import { cartRouter } from './routers/cartRoutes.ts'
import { ordersRouter } from './routers/ordersRoutes.ts'
import type { Request, Response, NextFunction } from 'express'


const PORT = 8009

const app = express()

app.use(cors())
app.use(express.json())
await initializeDatabase()

const sessionSecret = process.env.SESSION_SECRET
if (!sessionSecret) {
    throw new Error('SESSION_SECRET is missing from environment variables')
}

app.use(session({
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 2
    }
}))


app.use('/api/products', productsRouter)

app.use('/api/auth', authRouter)

app.use('/api/cart', cartRouter)

app.use('/api/orders', ordersRouter)


app.use((req, res) => {
    res.status(404).json({message: 'endpoint not found'})
})

app.use((
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    if (res.headersSent) {
        next(err)
        return
    }

    // Handle invalid JSON
    if (
        err instanceof SyntaxError &&
        'type' in err &&
        err.type === 'entity.parse.failed'
    ) {
        res.status(400).json({
            message: 'Invalid JSON request body'
        })
        return
    }

    // Handle unexpected errors
    console.error(err)

    res.status(500).json({
        message: 'Internal Server Error'
    })
})




app.listen(PORT, () => {console.log(`listening on port: ${PORT}`)})


/*
Method	      Route	                Purpose
POST	DONE---/api/auth/register	        Register
POST	DONE---/api/auth/login	            Login
POST	DONE---/api/auth/logout	            Logout
GET	    DONE---/api/products	            All products
GET	    DONE---/api/products/brand/:brand	Brand filter
GET	    DONE---/api/cart	                View cart
POST	DONE---/api/cart/items	            Add to cart
PATCH	DONE---/api/cart/items/:id	        Update quantity
DELETE	DONE---/api/cart/items/:id	        Remove from cart
POST	/api/orders	                Simulated checkout
GET	    DONE---/api/orders/:id	            Order confirmation

query params -----   
     1. search by model where it matches LIKE %what user types%
     2. order by year high to low or low to high
     3. order by price high to low or low to high
     4. order by brand
*/