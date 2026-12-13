const express = require('express');
const cors = require('cors');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim());

app.use(express.json());
app.use(cors({ origin: allowedOrigins }));

app.use('/api/auth', require('./routes/auth_route'));
app.use('/api/secteurs', require('./routes/secteur_route'));
app.use('/api/sites', require('./routes/site_route'));
app.use('/api/techniciens', require('./routes/technicien_route'));
app.use('/api/interventions', require('./routes/intervention_route'));
app.use('/api/statistiques', require('./routes/statistique_route'));

app.get('/api/test', (req, res) => {
    res.send('Server works');
});

app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
});

module.exports = app;
