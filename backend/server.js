import app from './app.js'
import { connectDatabase } from './config/database.js'
import { env } from './config/env.js'

async function startServer() {
  if (env.mongoUri) {
    await connectDatabase(env.mongoUri)
  } else {
    console.warn('MONGO_URI absent : le serveur démarre sans connexion à MongoDB.')
  }

  app.listen(env.port, () => {
    console.log(`BerwaConnect API disponible sur http://localhost:${env.port}`)
  })
}

startServer().catch((error) => {
  console.error('Échec du démarrage du serveur BerwaConnect.', error)
  process.exitCode = 1
})
