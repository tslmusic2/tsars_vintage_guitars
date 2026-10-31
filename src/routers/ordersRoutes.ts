import express from 'express'
import { postOrder } from '../handlers/ordersHandlers.ts'
import { requireAuth } from '../middleware/requireAuth.ts'


export const ordersRouter = express.Router()


ordersRouter.post('/checkout', requireAuth, postOrder)