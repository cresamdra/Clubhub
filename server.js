const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Enable CORS para sa frontend requests
app.use(cors());

// Para ma-serve ang static files ng frontend
app.use(express.static(path.join(__dirname, 'frontend')));



app.listen(PORT, () => {
  console.log(`🔥 Server running at http://localhost:${PORT}`);
});