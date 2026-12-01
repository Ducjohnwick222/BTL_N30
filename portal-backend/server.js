const portalRoutes = require('./src/routes/portalRoutes');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/api/portal', portalRoutes);

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Portal Backend is running!',
        service: 'Academic Portal Integration System',
        services: {
            academicApi: process.env.ACADEMIC_API_URL,
            financeApi: process.env.FINANCE_API_URL
        }
    });
});

app.listen(PORT, () => {
    console.log(`Portal Backend running at http://localhost:${PORT}`);
});
