import type {Request, Response} from 'express'
import { db } from '../data/database.ts'


export async function getProducts(req:Request, res:Response):Promise<void> {

    try {

        //Reject unknown parameters, and duplicate values at runtime
        //using  URLsearchparams
        const params = new URL(req.originalUrl, 'http://localhost').searchParams


        const allowedParams = ['brand', 'model', 'sortBy', 'order']
        const keys = params.keys()
        for (const key of keys) {
            if (!allowedParams.includes(key)) {
                res.status(400).json({message: `${key} is not an allowed query parameter`})
                return 
            }

            if (params.getAll(key).length > 1) {
                res.status(400).json({message: `${key} is a duplicate parameter`})
                return
            }

        }

        const brand = params.get('brand')
        const model = params.get('model')
        const sortBy = params.get('sortBy')
        const order = params.get('order')
        

        let sql = `SELECT * FROM products`

        const conditions = []
        const values = []


        //brand	Filter by brand (already implemented)	brand=gibson
        if (brand !== null) {
            if (
                typeof brand !== 'string' || 
                brand.trim().length === 0 ||
                brand.length > 100
            ) {
                res.status(400).json({message: 'brand must be a non empty string'})
                return 
            }
            conditions.push('brand = ? COLLATE NOCASE')
            values.push(brand.trim())
        }



        //model	Search for a partial model name	model=strat
        if (model !== null) {
            if (
                typeof model !== 'string' || 
                model.trim().length === 0 ||
                model.length > 100
            ) {
                res.status(400).json({message: 'model must be a non empty string'})
                return 
            }
            conditions.push(' model LIKE ? ')
            values.push(`%${model}%`)
        }

        if (conditions.length > 0) {
                sql += ` WHERE ${conditions.join(' AND ')}`
        }
        

        if (order !== null && sortBy === null) {
            res.status(400).json({message: 'sortBy required when order is supplied'})
                return 
        }

        //sortBy	Choose which column to sort	sortBy=price-----------------
        const allowedSortBy = ['brand', 'model', 'price', 'year']
        
        if (sortBy !== null) {
            const sortByValue = allowedSortBy.find(column => column.trim().toLowerCase() === sortBy.trim().toLowerCase())
            if (!sortByValue) {
                res.status(400).json({message: `${sortBy} is an invalid sorting option`})
                return 
            }
            
            sql += ` ORDER BY ${sortByValue}`

            if (order !== null) {
                if (order.toLowerCase() !== 'asc' && order.toLowerCase() !== 'desc') {
                    res.status(400).json({message: 'order must be asc or desc'})
                        return 
                } 

                sql += ` ${order}`
            }


        }   

        
console.log(conditions)
console.log(sql)
console.log(values)

        const products = await db.all(`
            ${sql}
            `, values)


    
        console.table(products)
        res.json(products)
        return


    } catch(err) {
        console.log(err)
        res.status(500).json({message: 'Internal Server Error'})
        return 
    }

}



//--------Filter by id
export async function getSingleProduct(req:Request<{id:number}>, res:Response):Promise<void> {

    try {

        const id = Number(req.params.id)

        if (!Number.isSafeInteger(id) || id < 1) {
            res.status(400).json({message: 'id must be a valid number greater then 0'})
            return 
        }

        const idProduct = await db.get(`
            SELECT * FROM products
            WHERE id = ?;
            `, [id])

        if (!idProduct) {
            res.status(404).json({message: 'product not found'})
            return 
        }


    console.table(idProduct)
        res.json(idProduct)

    } catch(err) {
        console.log(err)
        res.status(500).json({message: 'Internal Server Error'})
        return 
    }
 
}
