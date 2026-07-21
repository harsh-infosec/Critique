// const express = require('express');
import express from 'express'
// const cors = require("cors");
import cors from 'cors'
// const roast = require("./roast");
import {roast} from './roast.js'
const app = express();
app.use(cors());
app.use(express.json());


app.post('/roastplayer',async (req,res)=>{
     const player = req.body.category;
        
     const getRoast = await roast(player);
     res.json({
        critique:getRoast
     })
})

app.listen(3000,()=>console.log("server is running"));