const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');
const { PASSENGER, DRIVER, ADMIN } = require('../../../contracts/roles');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'sawari_dev_secret';

router.post('/register', async (req, res) => {
  try {
    const { phone, password, role } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: 'phone and password are required' });
    }

    const normalizedRole = [PASSENGER, DRIVER, ADMIN].includes(role) ? role : PASSENGER;
    const hashedPassword = await bcrypt.hash(password, 10);

    if (normalizedRole === DRIVER) {
      const existing = await prisma.driver.findUnique({ where: { phone } });
      if (existing) {
        return res.status(409).json({ error: 'Driver already exists' });
      }
      const driver = await prisma.driver.create({
        data: {
          phone,
          password: hashedPassword,
          role: normalizedRole,
          isApproved: false,
        },
      });
      return res.status(201).json({ id: driver.id, phone: driver.phone, role: driver.role, isApproved: driver.isApproved });
    }

    const existingUser = await prisma.user.findUnique({ where: { phone } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const user = await prisma.user.create({
      data: {
        phone,
        password: hashedPassword,
        role: normalizedRole,
      },
    });

    return res.status(201).json({ id: user.id, phone: user.phone, role: user.role });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password, role } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: 'phone and password are required' });
    }

    const normalizedRole = [PASSENGER, DRIVER, ADMIN].includes(role) ? role : PASSENGER;
    const account = normalizedRole === DRIVER
      ? await prisma.driver.findUnique({ where: { phone } })
      : await prisma.user.findUnique({ where: { phone } });

    if (!account) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, account.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: account.id, phone: account.phone, role: normalizedRole }, JWT_SECRET, {
      expiresIn: '12h',
    });

    return res.json({ token, role: normalizedRole, id: account.id });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
