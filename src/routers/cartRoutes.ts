import express from 'express'
import { 
    getCart, 
    addToCart, 
    updateCart, 
    deleteFromCart
} from '../handlers/cartHandlers.ts'
import { requireAuth } from '../middleware/requireAuth.ts'



export const cartRouter = express.Router()

//cartRouter.use(requireAuth)  can use just this.  it will requireAuth on all routers below

cartRouter.get('/', requireAuth, getCart)

cartRouter.post('/items', requireAuth, addToCart)

cartRouter.patch('/items/:productId', requireAuth, updateCart)

cartRouter.delete('/items/:productId', requireAuth, deleteFromCart)

/*
GET	    /api/cart	                
POST	/api/cart/items	           
PATCH	/api/cart/items/:id	        
DELETE	/api/cart/items/:id
*/