
const express = require('express')
const bcrypt = require('bcrypt')
const db = require('../db')

const router = express.Router()

// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `

        db.query(sql, [name, email, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        message: 'Email already registered'
                    })
                }

                console.log('Registration Error:', err)

                return res.status(500).json({
                    message: 'Registration failed'
                })
            }

            return res.status(201).json({
                message: 'Registration successful',
                userId: result.insertId
            })
        })

    } catch (error) {
        console.log('Registration Error:', error)

        return res.status(500).json({
            message: 'Server error'
        })
    }
})

// LOGIN
router.post('/login', (req, res) => {

    console.log('LOGIN ROUTE HIT:', req.body.email)

    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        })
    }

    const sql = 'SELECT * FROM users WHERE email = ?'

    db.query(sql, [email], async (err, results) => {
        try {
            if (err) {
                console.log('Login Database Error:', err)

                return res.status(500).json({
                    message: 'Database error during login'
                })
            }

            if (results.length === 0) {
                console.log('User not found:', email)

                return res.status(401).json({
                    message: 'Invalid email or password'
                })
            }

            const user = results[0]

            const isMatch = await bcrypt.compare(
                password,
                user.password
            )

            if (!isMatch) {
                console.log('Password does not match')

                return res.status(401).json({
                    message: 'Invalid email or password'
                })
            }

            console.log('Login successful:', email)

            return res.status(200).json({
                message: 'Login successful',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            })

        } catch (error) {
            console.log('Login Error:', error)

            return res.status(500).json({
                message: 'Server error during login'
            })
        }
    })
})

module.exports = router
