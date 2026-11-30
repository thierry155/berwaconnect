import app from './app.js'
import { connectDatabase } from './config/database.js'
import { env } from './config/env.js'

async function startServer() {
  await connectDatabase()

  app.listen(env.port, () => {
    console.log(`BerwaConnect API disponible sur http://localhost:${env.port}`)
  })
}

startServer().catch((error) => {
  console.error('Échec du démarrage du serveur BerwaConnect.', error)
  process.exitCode = 1
})
