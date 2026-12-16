import { loadConfig } from './config/env.js'
import { createApp } from './app.js'

const config = loadConfig()
const app = createApp(config)

app.listen(config.port, () => {
  console.log(`API Wearly démarrée sur http://localhost:${config.port}`)
})
