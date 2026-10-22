import fs from 'node:fs/promises'
import {db, initializeDatabase } from './database.ts'



try {

    await initializeDatabase()

    const seed = await fs.readFile(
        new URL('./seed.sql', import.meta.url), 'utf8'
        )

    await db.exec(seed)

    console.log('Database seeded successfully')

} finally {
    await db.close()
}



