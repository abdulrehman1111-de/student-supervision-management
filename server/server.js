const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())

app.get("/", (req, res)=>{
    res.send("Student management system server is working!")
})

const PORT = 3000
app.listen(PORT, ()=>{
    console.log(`Server listening at port: ${PORT}`)
})