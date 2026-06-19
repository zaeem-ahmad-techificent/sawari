const express = require('express');
const prisma = require('../prismaClient');

const router = express.Router();

// GET all zones
router.get('/', async (req, res) => {
  try {
    const zones = await prisma.zone.findMany();
    res.json(zones);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch zones' });
  }
});

// GET zone by id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const zone = await prisma.zone.findUnique({
      where: { id: parseInt(id) },
    });
    if (!zone) {
      return res.status(404).json({ error: 'Zone not found' });
    }
    res.json(zone);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch zone' });
  }
});

// POST create a new zone
router.post('/', async (req, res) => {
  try {
    const { name, latitude, longitude, isActive } = req.body;
    
    if (!name || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Name, latitude, and longitude are required' });
    }

    const zone = await prisma.zone.create({
      data: {
        name,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        isActive: isActive !== undefined ? isActive : true,
      },
    });
    res.status(201).json(zone);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create zone' });
  }
});

// PUT update a zone
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, latitude, longitude, isActive } = req.body;

    const dataToUpdate = {};
    if (name !== undefined) dataToUpdate.name = name;
    if (latitude !== undefined) dataToUpdate.latitude = parseFloat(latitude);
    if (longitude !== undefined) dataToUpdate.longitude = parseFloat(longitude);
    if (isActive !== undefined) dataToUpdate.isActive = isActive;

    const zone = await prisma.zone.update({
      where: { id: parseInt(id) },
      data: dataToUpdate,
    });
    res.json(zone);
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Zone not found' });
    }
    res.status(500).json({ error: 'Failed to update zone' });
  }
});

// DELETE a zone
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.zone.delete({
      where: { id: parseInt(id) },
    });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Zone not found' });
    }
    res.status(500).json({ error: 'Failed to delete zone' });
  }
});

module.exports = router;
