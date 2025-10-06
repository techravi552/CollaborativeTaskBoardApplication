require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
import boardRoutes from "./routes/board.js";


const app = express();
app.use(express.json());
app.use(morgan('dev'));
app.use(cors());


// connect db
connectDB(process.env.MONGO_URI);


// routes
app.use('/api/auth', authRoutes);
app.use("/api/boards", boardRoutes);

app.get('/', (req, res) => res.send('Taskboard backend is running'));


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));