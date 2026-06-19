const express = require('express');
const prisma = require('../prismaClient');

const router = express.Router();

// GET all fares
router.get('/', async (req, res) => {
  try {
    const fares = await prisma.fare.findMany({
      include: {
        sourceZone: true,
        destinationZone: true,
      },
    });
    res.json(fares);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch fares' });
  }
});

// GET fare by source and destination zone ids
router.get('/:sourceId/:destinationId', async (req, res) => {
  try {
    const { sourceId, destinationId } = req.params;
    const fare = await prisma.fare.findUnique({
      where: {
        sourceZoneId_destinationZoneId: {
          sourceZoneId: parseInt(sourceId),
          destinationZoneId: parseInt(destinationId),
        },
      },
      include: {
        sourceZone: true,
        destinationZone: true,
      },
    });
    
    if (!fare) {
      return res.status(404).json({ error: 'Fare not found' });
    }
    
    res.json(fare);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch fare' });
  }
});

// POST create a new fare (and its reverse)
router.post('/', async (req, res) => {
  try {
    const { sourceZoneId, destinationZoneId, pricePaisa, description } = req.body;
    
    if (!sourceZoneId || !destinationZoneId || pricePaisa === undefined) {
      return res.status(400).json({ error: 'sourceZoneId, destinationZoneId, and pricePaisa are required' });
    }

    if (sourceZoneId === destinationZoneId) {
      return res.status(400).json({ error: 'sourceZoneId and destinationZoneId cannot be the same' });
    }

    // Use a transaction to create both fares at the same time
    const [fare, reverseFare] = await prisma.$transaction([
      prisma.fare.upsert({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(sourceZoneId),
            destinationZoneId: parseInt(destinationZoneId),
          },
        },
        update: {
          pricePaisa: parseInt(pricePaisa),
          description,
        },
        create: {
          sourceZoneId: parseInt(sourceZoneId),
          destinationZoneId: parseInt(destinationZoneId),
          pricePaisa: parseInt(pricePaisa),
          description,
        },
      }),
      prisma.fare.upsert({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(destinationZoneId),
            destinationZoneId: parseInt(sourceZoneId),
          },
        },
        update: {
          pricePaisa: parseInt(pricePaisa),
          description,
        },
        create: {
          sourceZoneId: parseInt(destinationZoneId),
          destinationZoneId: parseInt(sourceZoneId),
          pricePaisa: parseInt(pricePaisa),
          description,
        },
      })
    ]);

    res.status(201).json({ fare, reverseFare });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create fare' });
  }
});

// PUT update a fare (and its reverse)
router.put('/:sourceId/:destinationId', async (req, res) => {
  try {
    const { sourceId, destinationId } = req.params;
    const { pricePaisa, description } = req.body;

    if (pricePaisa === undefined && description === undefined) {
      return res.status(400).json({ error: 'Nothing to update' });
    }

    const dataToUpdate = {};
    if (pricePaisa !== undefined) dataToUpdate.pricePaisa = parseInt(pricePaisa);
    if (description !== undefined) dataToUpdate.description = description;

    // We can assume the reverse fare exists because we enforce it on creation.
    // Use transaction to update both
    const [fare, reverseFare] = await prisma.$transaction([
      prisma.fare.update({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(sourceId),
            destinationZoneId: parseInt(destinationId),
          },
        },
        data: dataToUpdate,
      }),
      prisma.fare.update({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(destinationId),
            destinationZoneId: parseInt(sourceId),
          },
        },
        data: dataToUpdate,
      })
    ]);

    res.json({ fare, reverseFare });
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Fare not found' });
    }
    res.status(500).json({ error: 'Failed to update fare' });
  }
});

// DELETE a fare (and its reverse)
router.delete('/:sourceId/:destinationId', async (req, res) => {
  try {
    const { sourceId, destinationId } = req.params;

    await prisma.$transaction([
      prisma.fare.delete({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(sourceId),
            destinationZoneId: parseInt(destinationId),
          },
        },
      }),
      prisma.fare.delete({
        where: {
          sourceZoneId_destinationZoneId: {
            sourceZoneId: parseInt(destinationId),
            destinationZoneId: parseInt(sourceId),
          },
        },
      })
    ]);

    res.status(204).send();
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Fare not found' });
    }
    res.status(500).json({ error: 'Failed to delete fare' });
  }
});

module.exports = router;
