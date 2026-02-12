const express = require('express');
const router = express.Router();
const User = require('../models/User')
const jwt = require('jsonwebtoken');

router.post('/signup', async (req, res) => {
    try {
        const { username, firstname, lastname, password } = req.body;

        if (!username || !firstname || !lastname || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const existingUser = await User.findOne({username});
        if (existingUser) {
            return res.status(400).json({ message: "User already exists." })
        }

        const user = new User({ username, firstname, lastname, password });
        await user.save();

        res.status(201).json({ message: "User created successfully.", user_id: user._id });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: "Server error." })
    }
});

router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: "All fields are required." });
        }

        const user = await User.findOne({ username });
        if (!user) {
            return res.status(401).json({ message: "Invalid Username or Password." });
        }

        const matchPass = await user.matchPassword(password);
        if (!matchPass) {
            return res.status(401).json({ message: "Invalid Username or Password." });
        }

        const token = jwt.sign(
            { username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: "1d"}
        );

        res.status(200).json({ token, username: user.username });
    } catch (e) {
        console.log(e);
        res.status(500).json({ message: "Server error." });
    }
});

module.exports = router;