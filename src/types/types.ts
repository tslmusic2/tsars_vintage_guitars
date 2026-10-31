

export type Product = {
    id: number,
    brand: string,
    model: string,
    price: number,
    quantity: number,
    year: string,
}

export type Products = Product[]

export type UserInfo = {
    id: number,
    email: string,
    password_hash: string
}


export type CartItem = {
    productId: number,
    brand: string,
    model: string,
    price: number,
    year: number,
    quantity: number
}

export type CartItems = CartItem[]

export type CheckoutCartItem = {
        product_id: number, 
        cart_quantity: number, 
        price: number, 
        product_quantity: number
    }



export type Order = {
    id: number,
    userId: number,
    orderTotal: number,
    createdAt: Date
}

export type OrderItems = {
    orderId: number
    productId: number, 
    quantity: number, 
    itemTotal: number
}