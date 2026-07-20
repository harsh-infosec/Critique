const express = require('express');
const cors = require("cors");
const roast = require("./roast");
const app = express();
app.use(cors());
app.use(express.json());


app.post('/roastplayer',(req,res)=>{
     const player = req.body.category;
        
     const getRoast = roast(player);
     res.json({
        critique:getRoast
     })
})

app.listen(3000,()=>console.log("server is running"));