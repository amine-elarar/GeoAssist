const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const app = require('./app');
const connect_db = require('./config/connect_db');

const PORT = process.env.PORT || 4090;

const start_server = async () => {
    try {
        if (!process.env.MONGO_URI || !process.env.JWT_KEY) {
            throw new Error('MONGO_URI and JWT_KEY must be defined in the root .env file');
        }

        await connect_db();
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Server startup error:', error);
        process.exit(1);
    }
};

start_server();
