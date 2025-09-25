require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult, query } = require('express-validator');

const User = require('./models/User');
const Application = require('./models/Application');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(helmet());

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET;

mongoose
    .connect(MONGO_URI, { autoIndex: true })
    .then(() => console.log('MongoDB connected'))
    .catch((err) => {
        console.error('Mongo connection error', err);
        process.exit(1);
    });

function generateToken(user) {
    return jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, {
        expiresIn: '7d',
    });
}

function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Unauthorized' });
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        return next();
    } catch (e) {
        return res.status(401).json({ message: 'Invalid token' });
    }
}

async function ensureOperator() {
    const email = process.env.OPERATOR_EMAIL;
    const password = process.env.OPERATOR_PASSWORD;
    const existing = await User.findOne({ email });
    if (!existing) {
        const passwordHash = await bcrypt.hash(password, 10);
        await User.create({ email, passwordHash, role: 'operator' });
        console.log(`Seeded operator user: ${email} / ${password}`);
    }
}

app.get('/', (req, res) => {
    res.json({ status: 'ok' });
});

app.post(
    '/api/auth/login',
    [
        body('email').trim().isEmail(),
        body('password').isString().isLength({ min: 4 }),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.array() });

        const email = String(req.body.email || '')
            .trim()
            .toLowerCase();
        const password = String(req.body.password || '');
        const user = await User.findOne({ email });
        if (!user)
            return res.status(401).json({ message: 'Invalid credentials' });
        const ok = await bcrypt.compare(password, user.passwordHash);
        if (!ok)
            return res.status(401).json({ message: 'Invalid credentials' });
        const token = generateToken(user);
        return res.json({
            token,
            user: { email: user.email, role: user.role },
        });
    }
);

app.post(
    '/api/applications',
    [
        body('fullName').isString().trim().notEmpty(),
        body('phone')
            .isString()
            .trim()
            .notEmpty()
            .matches(/^[+\d\s().-]{7,}$/),
        body('description')
            .optional()
            .isString()
            .trim()
            .isLength({ max: 2000 }),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.array() });
        const { fullName, phone, description } = req.body;
        const saved = await Application.create({
            fullName,
            phone,
            description: description || '',
        });
        return res
            .status(201)
            .json({ id: saved._id, submittedAt: saved.submittedAt });
    }
);

app.get(
    '/api/applications',
    [
        authMiddleware,
        query('q').optional().isString(),
        query('page').optional().toInt().isInt({ min: 1 }),
        query('limit').optional().toInt().isInt({ min: 1, max: 100 }),
        query('sortBy').optional().isIn(['submittedAt', 'fullName', 'phone']),
        query('sortOrder').optional().isIn(['asc', 'desc']),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty())
            return res.status(400).json({ errors: errors.array() });

        const {
            q = '',
            page = 1,
            limit = 10,
            sortBy = 'submittedAt',
            sortOrder = 'desc',
        } = req.query;

        const filter = q
            ? {
                  $or: [
                      { fullName: { $regex: q, $options: 'i' } },
                      { phone: { $regex: q, $options: 'i' } },
                      { description: { $regex: q, $options: 'i' } },
                  ],
              }
            : {};

        const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };
        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            Application.find(filter).sort(sort).skip(skip).limit(limit),
            Application.countDocuments(filter),
        ]);

        return res.json({
            items,
            total,
            page: Number(page),
            limit: Number(limit),
        });
    }
);

app.listen(PORT, async () => {
    await ensureOperator();
    console.log(`Server listening on http://localhost:${PORT}`);
});
