import sqlite3 from 'sqlite3'
import { open } from 'sqlite'
import fs from 'fs/promises'
import path from 'node:path'


export const db = await open({
        filename: path.join('./src/data/vintageGuitars.db'),
        driver: sqlite3.Database
    })

export async function initializeDatabase() {

    const schema = await fs.readFile(new URL('./schema.sql', import.meta.url), 'utf8')

    await db.exec('PRAGMA foreign_keys = ON')
    await db.exec(schema)

}


export async function openDatabase() {


    const connection = await open({
        filename: './src/data/vintageGuitars.db',
        driver: sqlite3.Database
    })

    await connection.exec('PRAGMA foreign_keys = ON')

    return connection


}
