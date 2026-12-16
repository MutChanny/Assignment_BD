import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../configs/db.js";
import Customer from "../models/Customer.js";

const sampleCustomers = [
  {
    name: "Nguyen Van An",
    phone: "0901234501",
    email: "an.nguyen@example.com",
    address: "12 Le Loi, District 1, Ho Chi Minh City",
    note: "VIP regular customer",
  },
  {
    name: "Tran Thi Bich",
    phone: "0901234502",
    email: "bich.tran@example.com",
    address: "45 Nguyen Hue, District 1, Ho Chi Minh City",
    note: "Prefers e-receipt",
  },
  {
    name: "Le Hoang Cuong",
    phone: "0901234503",
    email: "cuong.le@example.com",
    address: "88 Hai Ba Trung, District 3, Ho Chi Minh City",
    note: "Wholesale buyer",
  },
  {
    name: "Pham Minh Dung",
    phone: "0901234504",
    email: "dung.pham@example.com",
    address: "23 Vo Van Tan, District 3, Ho Chi Minh City",
    note: "",
  },
  {
    name: "Vo Thi Hoa",
    phone: "0901234505",
    email: "hoa.vo@example.com",
    address: "105 Cach Mang Thang 8, District 10, Ho Chi Minh City",
    note: "Morning pickup orders",
  },
  {
    name: "Dang Quoc Huy",
    phone: "0901234506",
    email: "huy.dang@example.com",
    address: "77 Phan Xich Long, Phu Nhuan, Ho Chi Minh City",
    note: "Loyalty member",
  },
  {
    name: "Bui Thanh Lan",
    phone: "0901234507",
    email: "lan.bui@example.com",
    address: "19 Tran Hung Dao, District 5, Ho Chi Minh City",
    note: "",
  },
  {
    name: "Do Van Minh",
    phone: "0901234508",
    email: "minh.do@example.com",
    address: "302 Dien Bien Phu, Binh Thanh, Ho Chi Minh City",
    note: "Corporate account",
  },
  {
    name: "Hoang Ngoc Nhi",
    phone: "0901234509",
    email: "nhi.hoang@example.com",
    address: "54 Nguyen Thi Minh Khai, District 1, Ho Chi Minh City",
    note: "Requests gift wrapping",
  },
  {
    name: "Ngo Duc Tai",
    phone: "0901234510",
    email: "tai.ngo@example.com",
    address: "61 Ly Tu Trong, District 1, Ho Chi Minh City",
    note: "Weekend shopper",
  },
];

const seedCustomers = async () => {
  await connectDB();

  let inserted = 0;
  for (const item of sampleCustomers) {
    const exists = await Customer.findOne({ name: item.name, phone: item.phone });
    if (!exists) {
      await Customer.create(item);
      inserted += 1;
    }
  }

  const total = await Customer.countDocuments();
  console.log(`Seed complete: inserted ${inserted} sample customer(s), total in DB: ${total}`);
  await mongoose.disconnect();
};

seedCustomers().catch(async (error) => {
  console.error("Failed to seed customers:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
