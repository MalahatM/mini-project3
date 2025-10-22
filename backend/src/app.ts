import express from "express";
import { ScanCommand,PutCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./dynamo.js";
import { randomUUID } from "crypto";
import jwt from "jsonwebtoken";
import { verifyToken } from "./middleware/verifyToken.js";
import cors from "cors";
import bcrypt from "bcrypt";






const app = express();

app.use(
  cors({
    origin: "*", // 👈 به همهٔ پورت‌ها و دامنه‌ها اجازه می‌ده
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);
app.use(express.json());

app.get("/users", async (req, res) => {
  try {
    const command = new ScanCommand({
      TableName: "user", 
    });
    const result = await db.send(command);
    res.json(result.Items);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

// ---------- POST register ----------
app.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: "All fields (username, email, password) are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10); // 👈 رمزنگاری
    const pk = `USER#${username}`;
    const sk = `PROFILE#${username}`;

    const command = new PutCommand({
      TableName: "user",
      Item: {
        pk,
        sk,
        id: randomUUID(),
        username,
        email,
        password: hashedPassword, // 👈 ذخیره hash به‌جای plain text
      },
    });

    await db.send(command);

    res.status(201).json({
      message: "User registered successfully",
      user: { username, email },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to register user" });
  }
});



// ---------- POST login ----------

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const command = new ScanCommand({
      TableName: "user",
      FilterExpression: "email = :email",
      ExpressionAttributeValues: { ":email": email },
    });

    const result = await db.send(command);

    if (!result.Items || result.Items.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = result.Items[0];

    // 🟢 بررسی رمز با bcrypt
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // ✅ ساخت JWT token
  const payload = {
  sub: user.id,            // "subject" = شناسه یکتا
  username: user.username,
  email: user.email,
};

const token = jwt.sign(payload, process.env.JWT_SECRET!, {
  expiresIn: "1h",
});



    res.json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Login failed" });
  }
});


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
