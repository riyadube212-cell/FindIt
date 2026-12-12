
const express = require('express')
const db = require('../db')

const router = express.Router()

// GET: Fetch all reported items
router.get('/', (req, res) => {
    const sql = `
        SELECT
            id,
            item_name AS name,
            category,
            description,
            location,
            item_date AS date,
            status,
            item_status
        FROM items
        ORDER BY created_at DESC
    `

    db.query(sql, (err, results) => {
        if (err) {
            console.log('Fetch items error:', err.message)
            return res.status(500).json({
                message: 'Failed to fetch items'
            })
        }

        res.status(200).json(results)
    })
})


// GET: Fetch details of a single item
router.get('/:id', (req, res) => {
    const itemId = req.params.id

    const sql = `
        SELECT
            id,
            item_name AS name,
            category,
            description,
            location,
            item_date AS date,
            status,
            item_status
        FROM items
        WHERE id = ?
    `

    db.query(sql, [itemId], (err, results) => {
        if (err) {
            console.log('Fetch item details error:', err.message)
            return res.status(500).json({
                message: 'Failed to fetch item details'
            })
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Item not found'
            })
        }

        res.status(200).json(results[0])
    })
})


// POST: Submit a lost or found item
router.post('/', (req, res) => {
    const {
        userId,
        itemName,
        category,
        description,
        location,
        itemDate,
        status
    } = req.body

    if (!userId || !itemName || !category || !location || !itemDate || !status) {
        return res.status(400).json({
            message: 'Please fill all required fields'
        })
    }

    if (!['Lost', 'Found'].includes(status)) {
        return res.status(400).json({
            message: 'Invalid item status'
        })
    }

    const sql = `
        INSERT INTO items
        (user_id, item_name, category, description, location, item_date, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `

    db.query(
        sql,
        [userId, itemName, category, description, location, itemDate, status],
        (err, result) => {
            if (err) {
                console.log('Submit item error:', err.message)
                return res.status(500).json({
                    message: 'Failed to submit item report'
                })
            }

            res.status(201).json({
                message: 'Item report submitted successfully!',
                itemId: result.insertId
            })
        }
    )
})


// POST: Submit a claim for an item
router.post('/:id/claims', (req, res) => {
    const itemId = req.params.id
    const { userId, reason } = req.body

    if (!userId || !reason || !reason.trim()) {
        return res.status(400).json({
            message: 'User ID and reason are required'
        })
    }

    // Check whether the item exists and is available
    const checkSql = `
        SELECT id, user_id, status, item_status
        FROM items
        WHERE id = ?
    `

    db.query(checkSql, [itemId], (err, results) => {
        if (err) {
            console.log('Item check error:', err.message)
            return res.status(500).json({
                message: 'Failed to check item'
            })
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: 'Item not found'
            })
        }

        const item = results[0]

        if (item.status !== 'Found' || item.item_status !== 'Reported') {
            return res.status(400).json({
                message: 'This item is not available for claims'
            })
        }

        if (Number(item.user_id) === Number(userId)) {
            return res.status(400).json({
                message: 'You cannot claim your own item'
            })
        }

       const insertSql = `
    INSERT INTO claims (item_id, user_id, claim_reason)
    VALUES (?, ?, ?)
`

        db.query(insertSql, [itemId, userId, reason.trim()], (err, result) => {
            if (err) {
                console.log('Claim submission error:', err.message)
                return res.status(500).json({
                    message: 'Failed to submit claim'
                })
            }

            res.status(201).json({
                message: 'Claim submitted successfully!',
                claimId: result.insertId
            })
        })
    })
})



// GET: Fetch all submitted claims (Admin)
router.get('/admin/claims', (req, res) => {

    const sql = `
        SELECT
            claims.id AS claim_id,
            claims.item_id,
            claims.user_id,
            claims.claim_reason,
            claims.claim_status,
            claims.created_at,
            items.item_name,
            items.location,
            users.name AS claimant_name,
            users.email AS claimant_email
        FROM claims
        JOIN items ON claims.item_id = items.id
        JOIN users ON claims.user_id = users.id
        ORDER BY claims.created_at DESC
    `

    db.query(sql, (err, results) => {
        if (err) {
            console.log('Fetch claims error:', err.message)
            return res.status(500).json({
                message: 'Failed to fetch claims'
            })
        }

        res.status(200).json(results)
    })
})



// PUT: Approve or reject a claim (Admin)
router.put('/admin/claims/:id', (req, res) => {

    const claimId = req.params.id
    const { claimStatus } = req.body

    if (!['Approved', 'Rejected'].includes(claimStatus)) {
        return res.status(400).json({
            message: 'Invalid claim status'
        })
    }

    const sql = `
        UPDATE claims
        SET claim_status = ?
        WHERE id = ?
    `

    db.query(sql, [claimStatus, claimId], (err, result) => {

        if (err) {
            console.log('Update claim error:', err.message)
            return res.status(500).json({
                message: 'Failed to update claim'
            })
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Claim not found'
            })
        }

        if (claimStatus === 'Approved') {
            const itemSql = `
                UPDATE items
                SET item_status = 'Claimed'
                WHERE id = (
                    SELECT item_id
                    FROM claims
                    WHERE id = ?
                )
            `

            db.query(itemSql, [claimId], (itemErr) => {
                if (itemErr) {
                    console.log('Update item status error:', itemErr.message)
                    return res.status(500).json({
                        message: 'Claim updated, but item status update failed'
                    })
                }

                res.json({ message: 'Claim approved successfully!' })
            })

        } else {
            res.json({ message: 'Claim rejected successfully!' })
        }
    })
})

// GET: Fetch dashboard statistics for a user
router.get('/dashboard/:userId', (req, res) => {

    const userId = Number(req.params.userId)

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: 'Invalid user ID'
        })
    }

    const sql = `
        SELECT
            (SELECT COUNT(*)
             FROM items
             WHERE user_id = ? AND status = 'Lost')
             AS lostItems,

            (SELECT COUNT(*)
             FROM items
             WHERE user_id = ? AND status = 'Found')
             AS foundItems,

            (SELECT COUNT(*)
             FROM claims
             WHERE user_id = ? AND claim_status = 'Pending')
             AS activeClaims,

            (SELECT COUNT(*)
             FROM items
             WHERE user_id = ? AND item_status = 'Returned')
             AS recoveredItems
    `

    db.query(
        sql,
        [userId, userId, userId, userId],
        (err, results) => {
            if (err) {
                console.log('Dashboard error:', err.message)
                return res.status(500).json({
                    message: 'Failed to fetch dashboard data'
                })
            }

            res.status(200).json(results[0])
        }
    )
})


module.exports = router
