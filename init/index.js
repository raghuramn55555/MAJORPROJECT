const mongoose = require("mongoose")
const initData = require("./data.js")
const Listing=require("../models/listing.js")
mongoose.connect("mongodb://127.0.0.1:27017/wanderlust")
.then((res)=>{
    console.log("Connected to DB")
})
.catch((err)=>{
    console.log("Error Occured With DB COnnection")
})


async function initDb(){
    await Listing.deleteMany({})
    initData.data = initData.data.map(obj => ({
    ...obj,
    owner: '694feb11a37217000d04b2ed'
}));

    await Listing.insertMany(initData.data);
    console.log("Initialized DB")
}

initDb()