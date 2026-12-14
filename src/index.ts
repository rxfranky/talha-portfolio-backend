import express from 'express'
import consumerRoutes from './routes/consumer.js'
import cors from 'cors'
import 'dotenv/config'

const app = express()

app.use(cors({
    origin: process.env.FRONTEND_URL,
    allowedHeaders: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'Content-Type']
}))

app.use(express.json())

app.use(consumerRoutes)

const port = process.env.PORT || 3000
app.listen(port, (err) => {
    return err ? console.error('err in creating express app') : console.log('express is listening on port 3000')
})