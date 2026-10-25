import express from 'express'
import { getProducts, getSingleProduct } from '../handlers/productHandlers.ts'


export const productsRouter = express.Router()


productsRouter.get('/', getProducts)

productsRouter.get('/:id', getSingleProduct)


