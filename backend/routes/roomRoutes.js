const ROOMS = require('../config/rooms.js');
const express = require('express');
const router = express.Router();

router.get("/", (req,res)=>{
   res.json(ROOMS);
});

module.exports = router;