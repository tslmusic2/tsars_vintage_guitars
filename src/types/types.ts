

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