<h1 align="center">🎟️ Coupon Management API</h1>

<p align="center">
  <i>Every discount needs rules. This API is the one checking them.</i>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express.js-000000?logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
  <img src="https://img.shields.io/badge/Tested%20with-Postman-FF6C37?logo=postman&logoColor=white" alt="Postman">
</p>

---

## 🧭 What is this?

A REST API that creates, manages and redeems discount coupons. A coupon can be a percentage off or a fixed amount off, and it can have a minimum order, a maximum discount, an expiry date and a usage limit.

The checkout steps each have their own endpoint, so a shop can ask *"how much would I save?"* without actually spending the coupon.

> 📋 Every command below sits in a code block. Use the copy button in the top-right corner of the block on GitHub.

---

## 🛤️ The life of a coupon

```text
   ┌──────────┐     ┌──────────────┐     ┌──────────────────┐     ┌───────────┐
   │  CREATE  │ ──▶ │   VALIDATE   │ ──▶ │  CALCULATE       │ ──▶ │   APPLY   │
   │  SAVE25  │     │ "can it be   │     │  DISCOUNT        │     │ one use   │
   │          │     │  used?"      │     │ "how much off?"  │     │ is spent  │
   └──────────┘     └──────────────┘     └──────────────────┘     └───────────┘
                          │                                             │
                          ▼                                             ▼
                  ❌ expired, inactive,                        ❌ usage limit reached
                     order too small
```

---

## 🚪 The five checks

Before a coupon is accepted, it has to get past all five:

| # | Check | Fails when |
|---|-------|-----------|
| 1 | Does it exist? | The code isn't in the database |
| 2 | Is it switched on? | `status` is not `active` |
| 3 | Is it still fresh? | Today is past `expiryDate` |
| 4 | Is the order big enough? | `orderAmount` is below `minOrderAmount` |
| 5 | Are there uses left? | Uses so far have reached `usageLimit` |

---

## ⚡ Try it in 60 seconds

**1. Clone and install**

```bash
git clone https://github.com/Techie192/coupon-management-api.git
cd coupon-management-api
npm install
```

**2. Add a `.env` file**

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
```

**3. Start the server**

```bash
node server.js
```

**4. Create a coupon**

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":25,"minOrderAmount":500,"maxDiscount":200,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":100,"status":"active"}'
```

**5. See what it would save you**

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

> The curl commands use single quotes, which work in macOS, Linux, Git Bash and WSL. On Windows CMD or PowerShell, use the Postman collection instead (see [below](#-test-it-with-postman)).

---

## 🧾 What a coupon looks like

| Field | Type | What it does |
|-------|------|--------------|
| `code` | String | The code customers type, e.g. `SAVE25` |
| `discountType` | String | `percentage` or `fixed` |
| `discountValue` | Number | The percent, or the fixed amount, taken off |
| `minOrderAmount` | Number | Smallest order the coupon works on |
| `maxDiscount` | Number | The most this coupon can ever take off |
| `expiryDate` | Date | When the coupon stops working |
| `usageLimit` | Number | How many times it can be used in total |
| `status` | String | `active` or `inactive` |

---

## 🧮 Math time

```text
percentage:  discount = orderAmount × discountValue / 100
             then capped at maxDiscount (if one is set)

fixed:       discount = discountValue

finalAmount = orderAmount − discount
```

Say `SAVE25` is 25% off with a 200 cap:

| Cart total | 25% would be | After the cap | You pay |
|-----------:|-------------:|--------------:|--------:|
| 600 | 150 | 150 | 450 |
| 1000 | 250 | **200** | 800 |
| 2000 | 500 | **200** | 1800 |

From 800 upwards the cap does the work, and the discount stops growing.

---

## 🗺️ Endpoint map

Base URL: `http://localhost:5001/api/coupons`. Tap an endpoint to open it.

### 📦 Manage coupons

<details>
<summary><b>POST</b> <code>/api/coupons</code> · Create a coupon</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons -H "Content-Type: application/json" -d '{"code":"SAVE30","discountType":"percentage","discountValue":30,"minOrderAmount":500,"maxDiscount":300,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":150,"status":"active"}'
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons</code> · List all coupons</summary>

<br>

```bash
curl http://localhost:5001/api/coupons
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/:id</code> · Get one coupon by ID</summary>

<br>

Swap `COUPON_ID` for an `_id` from your database.

```bash
curl http://localhost:5001/api/coupons/COUPON_ID
```

</details>

<details>
<summary><b>GET</b> <code>/api/coupons/search/:code</code> · Find a coupon by its code</summary>

<br>

```bash
curl http://localhost:5001/api/coupons/search/SAVE25
```

</details>

<details>
<summary><b>PUT</b> <code>/api/coupons/:id</code> · Replace a coupon's details</summary>

<br>

Send the full coupon body.

```bash
curl -X PUT http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"code":"SAVE25","discountType":"percentage","discountValue":20,"minOrderAmount":600,"maxDiscount":250,"expiryDate":"2027-12-31T23:59:59.000Z","usageLimit":120,"status":"active"}'
```

</details>

<details>
<summary><b>PATCH</b> <code>/api/coupons/:id</code> · Change just a few fields</summary>

<br>

```bash
curl -X PATCH http://localhost:5001/api/coupons/COUPON_ID -H "Content-Type: application/json" -d '{"discountValue":15,"maxDiscount":150}'
```

</details>

<details>
<summary><b>DELETE</b> <code>/api/coupons/:id</code> · Remove a coupon</summary>

<br>

```bash
curl -X DELETE http://localhost:5001/api/coupons/COUPON_ID
```

</details>

### 🛒 At checkout

<details>
<summary><b>POST</b> <code>/api/coupons/check-minimum</code> · Is the order big enough?</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/check-minimum -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":500}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/calculate-discount</code> · How much would it save?</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/calculate-discount -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/validate</code> · Can this coupon be used? (no use spent)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/validate -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

<details>
<summary><b>POST</b> <code>/api/coupons/apply</code> · Use it (one use is spent)</summary>

<br>

```bash
curl -X POST http://localhost:5001/api/coupons/apply -H "Content-Type: application/json" -d '{"code":"SAVE25","orderAmount":1000}'
```

</details>

---

## 📮 Test it with Postman

The repo includes `Coupon_Management_API.postman_collection.json`.

1. Open Postman and click **Import**.
2. Choose the collection file from the repo.
3. Start the server, then run **Create Coupon** first. The other requests use `SAVE25`.
4. The requests with an ID in the URL contain sample IDs. Replace them with an `_id` from your own database.

---

## 🗂️ Project layout

```text
coupon-management-api/
├── config/          # database connection
├── controllers/     # request logic for each endpoint
├── middleware/      # code that runs between request and controller
├── models/          # the Coupon schema
├── routes/          # URL → controller mapping
├── postman/         # Postman files
├── server.js        # app entry point
├── package.json
└── README.md
```

---

## 👩‍💻 Author

**Isha Patel** · [GitHub](https://github.com/Techie192) · [LinkedIn](https://linkedin.com/in/isha-patel-ba4365314)
