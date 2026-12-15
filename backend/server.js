
const express = require('express')
const cors = require('cors')
const db = require('./db')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()

app.use(cors())
app.use(express.json())

// Authentication routes
app.use('/api/auth', authRoutes)
app.use('/api/items', itemRoutes)
app.get('/api/items-test', (req, res) => {
    res.send('ITEMS ROUTE WORKING')
})

app.get('/api/items-test', (req, res) => {
    res.send('ITEMS ROUTE WORKING')
})

app.get('/', (req, res) => {
    console.log('Home route accessed')
    res.send('HOME PAGE')
})

app.get('/test', (req, res) => {
    console.log('Test route accessed')
    res.send('TEST API WORKING')
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
