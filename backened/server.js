import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import dns from "node:dns";
import { dbConnect } from "./config/mongodb.js";
dns.setServers(["1.1.1.1", "8.8.8.8"]);
dotenv.config();
const app=express();
const port=process.env.PORT||4000;
dbConnect();

app.use(express.json());
app.use(cookieParser());
app.use(cors({credentials:true}))

app.get('/',(req,res)=>res.send("API WORKING"))

app.listen(port,()=>console.log(`Server started on PORT:${port}`))