const tuitionRoutes = require('./src/routes/tuitionRoutes');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./src/config/database');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());
app.use('/api/tuition', tuitionRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Finance API is running!',
        service: 'Finance Management System',
        database: 'Connected'
    });
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Finance API running at http://localhost:${PORT}`);
    });
};

startServer();
