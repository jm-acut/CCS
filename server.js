require("dotenv").config();

const { createClient } =
require("@supabase/supabase-js");

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 3000;

// =====================
// PRODUCTS
// =====================

let products = [
  {
    id: 1,
    name: "Salad with Avocado",
    price: 420
  },
  {
    id: 2,
    name: "Salad Bowl",
    price: 390
  },
  {
    id: 3,
    name: "Cooked Food",
    price: 390
  },
  {
    id: 4,
    name: "Healthy Bowl",
    price: 190
  }
];

// =====================
// AUTH API
// =====================

// REGISTER
app.post("/api/register", async (req, res) => {

  const { email, password, confirmPassword } = req.body;

  if (!email || !password || !confirmPassword) {
    return res.status(400).json({
      message: "Please fill all fields"
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      message: "Passwords do not match"
    });
  }

  const { data: existingUser } =
    await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();

  if (existingUser) {
    return res.status(400).json({
      message: "User already exists"
    });
  }

  const { data, error } =
    await supabase
      .from("users")
      .insert([
        {
          email,
          password
        }
      ])
      .select();

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.status(201).json({
    message: "Account created successfully",
    user: data[0]
  });
});

// LOGIN
app.post("/api/login", async (req, res) => {

  const { email, password } = req.body;

  const { data: user } =
    await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .eq("password", password)
      .single();

  if (!user) {
    return res.status(401).json({
      message: "Invalid email or password"
    });
  }

  res.json({
    message: "Login successful",
    user
  });
});

// =====================
// PRODUCTS API
// =====================

// GET ALL PRODUCTS
app.get("/api/products", (req, res) => {
  res.json(products);
});

// GET SINGLE PRODUCT
app.get("/api/products/:id", (req, res) => {

  const product = products.find(
    product => product.id == req.params.id
  );

  if (!product) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json(product);
});

// =====================
// CART API
// =====================

// ADD TO CART
app.post("/api/cart", async (req, res) => {

  const item = req.body;

  const { data, error } =
    await supabase
      .from("carts")
      .insert([
        {
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image
        }
      ])
      .select();

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.status(201).json({
    message: "Added to cart",
    cart: data
  });
});

// GET CART
app.get("/api/cart", async (req, res) => {

  const { data, error } =
    await supabase
      .from("carts")
      .select("*");

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.json(data);
});

// DELETE CART ITEM
app.delete("/api/cart/:id", async (req, res) => {

  const id = req.params.id;

  const { error } =
    await supabase
      .from("carts")
      .delete()
      .eq("id", id);

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.json({
    message: "Item removed"
  });
});

// =====================
// ORDERS API
// =====================

// PLACE ORDER
app.post("/api/orders", async (req, res) => {

  const {
    name,
    email,
    phone,
    address,
    total
  } = req.body;

  const orderNumber =
    "ECO" + Date.now();

  const { data, error } =
    await supabase
      .from("orders")
      .insert([
        {
          order_number: orderNumber,
          name,
          email,
          phone,
          address,
          total,
          status: "Pending"
        }
      ])
      .select();

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.status(201).json({
    message: "Order placed successfully",
    order: data[0]
  });
});

// GET ALL ORDERS
app.get("/api/orders", async (req, res) => {

  const { data, error } =
    await supabase
      .from("orders")
      .select("*");

  if (error) {
    return res.status(500).json({
      message: error.message
    });
  }

  res.json(data);
});

// UPDATE ORDER STATUS
app.put("/api/orders/:orderNumber", async (req, res) => {

  const { data, error } =
    await supabase
      .from("orders")
      .update({
        status: req.body.status
      })
      .eq("order_number", req.params.orderNumber)
      .select();

  if (error || data.length === 0) {
    return res.status(404).json({
      message: "Order not found"
    });
  }

  res.json({
    message: "Order updated",
    order: data[0]
  });
});

// =====================
// SERVER
// =====================

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});