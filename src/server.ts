import express from 'express'
import cors from 'cors'
import { initializeDatabase } from './data/database.ts'


const PORT = 8009

const app = express()

app.use(cors())
app.use(express.json())

await initializeDatabase()

app.get('/api/health', (req, res) => {
    res.json({message: 'server is running'})
})

app.listen(PORT, () => {console.log(`listening on port: ${PORT}`)})


/*
Method	      Route	                Purpose
POST	/api/auth/register	        Register
POST	/api/auth/login	            Login
POST	/api/auth/logout	        Logout
GET	    /api/products	            All products
GET	    /api/products/brand/:brand	Brand filter
GET	    /api/cart	                View cart
POST	/api/cart/items	            Add to cart
PATCH	/api/cart/items/:id	        Update quantity
DELETE	/api/cart/items/:id	        Remove from cart
POST	/api/orders	                Simulated checkout
GET	    /api/orders/:id	            Order confirmation
*/