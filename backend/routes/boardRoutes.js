/* eslint-disable @typescript-eslint/no-require-imports */
const express = require('express')

const { addBoard, getBoards, deleteBoard } = require('../controllers/boardController')
const authenticateToken = require('../middleware/authMiddleware')

const router = express.Router()
router.post('/add', authenticateToken, addBoard)
router.get('/', authenticateToken, getBoards)
router.delete('/:id', authenticateToken, deleteBoard)

module.exports = router
