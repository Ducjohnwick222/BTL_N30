const studentRoutes = require('./src/routes/studentRoutes');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/api/students', studentRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Academic API is running!',
        service: 'Academic Management System',
        database: 'Connected'
    });
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Academic API running at http://localhost:${PORT}`);
    });
};

startServer();
