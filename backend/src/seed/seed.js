import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Pod,Employee,Brand,Process,BrandProcess,Assignment,Availability,Holiday } from "../models/index.js";

const names=["Aarav Sharma","Vivaan Patel","Aditya Mehta","Vihaan Shah","Arjun Verma","Sai Iyer","Reyansh Gupta","Ayaan Khan","Krishna Rao","Ishaan Nair","Ananya Joshi","Diya Kapoor","Aadhya Singh","Myra Desai","Sara Khan","Ira Menon","Priya Shah","Neha Verma","Riya Patel","Kavya Rao","Rahul Das","Amit Jain","Nisha Kulkarni","Pooja Nair","Karan Mehta","Sneha Iyer","Rohan Gupta","Meera Shah","Dev Malhotra","Tara Joshi"];
const brandNames=["Fashion Store","Beauty Store","Electronics Store","Jewellery Store","Home Decor","Footwear Store","Grocery Store","Wellness Store","Lifestyle Store","Tech Store","Pet Supplies","Baby Care","Sports Hub","Kitchen World","Travel Gear","Books & More","Organic Basket","Mobile Zone","Urban Living","Daily Needs"];
const processDefs=[["Customer Support","CS"],["Abandoned Cart Conversion","ACC"],["Retention","RET"],["Non-Delivery Report","NDR"],["Operations","OPS"]];
await connectDB();
await Promise.all([Pod.deleteMany({}),Employee.deleteMany({}),Brand.deleteMany({}),Process.deleteMany({}),BrandProcess.deleteMany({}),Assignment.deleteMany({}),Availability.deleteMany({}),Holiday.deleteMany({})]);
const pods=await Pod.insertMany([{name:"Pod Alpha",leadName:"Sanjay Kulkarni",description:"Customer experience operations"},{name:"Pod Beta",leadName:"Priti Nair",description:"Conversion and retention"},{name:"Pod Gamma",leadName:"Manish Shah",description:"Fulfilment and specialist operations"}]);
const employees=await Employee.insertMany(names.map((name,i)=>({employeeCode:`EMP${String(i+1).padStart(3,"0")}`,name,email:`${name.toLowerCase().replaceAll(" ",".")}@example.com`,podId:pods[Math.floor(i/10)]._id,role:i===0||i===10||i===20?"POD_LEAD":"EMPLOYEE",fixedWeeklyOffs:[(i%7)],preferredWeeklyOffs:[(i+2)%7],maxAssignmentsPerDay:3,skills:["CS","ACC","RET","NDR","OPS"]})));
const brands=await Brand.insertMany(brandNames.map((name,i)=>({name,code:`BR${String(i+1).padStart(2,"0")}`,description:"Sample D2C client brand"})));
const processes=await Process.insertMany(processDefs.map(([name,code])=>({name,code})));
const rules=[],assignments=[];
for(let b=0;b<brands.length;b++){
  const isMulti=b>=16;
  const staff=isMulti?3:1;
  const pidx=b%5;
  const chosen=isMulti?[16+(b-16)*3,17+(b-16)*3,18+(b-16)*3]:[b];
  const processIndexes=isMulti?(b===19?[0,0,1]:[0,1,3]):[pidx,(pidx+1)%5,(pidx+2)%5];
  const unique=[...new Set(processIndexes)];
  for(const pi of unique){
    rules.push({brandId:brands[b]._id,processId:processes[pi]._id,workingDays:b%4===0?[1,2,3,4,5,6]:[0,1,2,3,4,5,6],holidaysOff:b%3===0,minStaff:(b===19&&pi===0)?2:1,shiftStart:"09:00",shiftEnd:"18:00"});
    const people=!isMulti?[chosen[0]]:(b===19?(pi===0?chosen.slice(0,2):[chosen[2]]):[chosen[unique.indexOf(pi)]]);
    for(const ei of people) assignments.push({employeeId:employees[ei]._id,brandId:brands[b]._id,processId:processes[pi]._id,priority:1});
  }
}
await BrandProcess.insertMany(rules);
await Assignment.insertMany(assignments);
// Two shared backup resources receive additional assignments across a few accounts.
for(let i=28;i<30;i++){
  for(let b=i-20;b<i-18;b++){
    if(brands[b]) await Assignment.create({employeeId:employees[i]._id,brandId:brands[b]._id,processId:processes[0]._id,priority:2}).catch(()=>{});
  }
}
const y=2026;
await Holiday.insertMany([{name:"Diwali (sample)",date:`${y}-11-08`,appliesToAll:true},{name:"Christmas (sample)",date:`${y}-12-25`,appliesToAll:true},{name:"Republic Day (sample)",date:`${y}-01-26`,appliesToAll:true}]);
console.log(`Seed complete: ${employees.length} employees, ${brands.length} brands, ${pods.length} pods, ${processes.length} processes.`);
console.log("Demo login: admin@roster.demo / Roster@123");
await mongoose.disconnect();
