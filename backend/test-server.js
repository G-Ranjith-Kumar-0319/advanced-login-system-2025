const express = require("express");
const app = express();

app.get("/health", (req, res) => {
  res.json({ success: true, message: "Test server is running" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Test server running on port ${PORT}`);
});
