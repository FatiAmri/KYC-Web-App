const express = require("express");
const app = express();
const cors = require("cors");
const cookieParser = require('cookie-parser')

const PORT = process.env.PORT || 4000;

//middleware
app.use(express.json()); //req.body
app.use(cookieParser());
app.use(cors({
  origin: ['http://localhost:3000'],
  methods : ['POST', 'GET', 'PUT'],
  credentials: true
}));

//ROUTES
app.use("/api", require("./routes/routes"));
app.use("/validation", require("./routes/ocr"));

app.listen(PORT, ()=>{
  console.log(`Server runing on port ${PORT}`);
});