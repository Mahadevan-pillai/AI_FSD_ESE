require('dotenv').config();
const jwt = require('jsonwebtoken');

// Sample payload mimicking a logged-in user
const payload = {
    id: "664687593c6f93d39502a1b9",
    email: "test@example.com"
};

// Generate token using the secret from .env
const token = jwt.sign(payload, process.env.JWT_SECRET || 'fallback_secret', { expiresIn: '1d' });

console.log("\n--- YOUR TEST JWT TOKEN ---\n");
console.log(token);
console.log("\n---------------------------\n");
console.log("Add this to your Postman/Thunder Client headers:");
console.log("Authorization: Bearer <token_above>");
