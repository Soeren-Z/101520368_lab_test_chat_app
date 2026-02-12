const express = require('express');
const GroupMessage = require('../models/GroupMessage.js');
const verifyToken = require('../middleware/authMiddleware.js');
const PrivateMessage = require('../models/PrivateMessage.js')

const router = express.Router();

router.get("/room/:room", verifyToken, async (req, res) => {

    const room = req.params.room;

    const messages = await GroupMessage.find({ room })
        .sort({ date_sent: 1 })
        .limit(100);

    res.json(messages);
});

router.get("/private/:user", verifyToken, async (req, res) => {
    const current = req.user.username;
    const other = req.params.user;

    const messages = await PrivateMessage.find({
        $or: [
            { from_user: current, to_user: other },
            { from_user: other, to_user: current }
        ]
    }).sort({ date_sent: 1 });

    res.json(messages);
});

router.get("/private/users", verifyToken, async (req, res) => {
    const current = req.user.username;

    const messages = await PrivateMessage.find({
        $or: [{ from_user: current }, { to_user: current }]
    });

    const users = new Set();

    messages.forEach(msg => {
        if (msg.from_user !== current) users.add(msg.from_user);
        if (msg.to_user !== current) users.add(msg.to_user);
    });

    res.json([...users]);
});

module.exports = router;