import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const app = express();
app.use(cors());
app.use(express.json());

// Swagger setup
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Student CRUD API',
      version: '1.0.0',
    },
  },
  apis: ['./server.js'],
};

const swaggerSpec = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// In-memory database
let students = [];
let idCounter = 1;

/**
 * @swagger
 * /students:
 *   post:
 *     summary: Create a new student
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - age
 *             properties:
 *               name:
 *                 type: string
 *                 example: Alice
 *               age:
 *                 type: integer
 *                 example: 20
 *     responses:
 *       201:
 *         description: Student created successfully
 */
app.post('/students', (req, res) => {
  const { name, age } = req.body;
  if (typeof name !== 'string' || !name.trim() || typeof age !== 'number' || age < 0) {
    return res.status(400).json({ error: 'Invalid student data' });
  }
  const student = { id: idCounter++, name: name.trim(), age };
  students.push(student);
  res.status(201).json(student);
});

/**
 * @swagger
 * /students:
 *   get:
 *     summary: Get all students
 *     responses:
 *       200:
 *         description: List of students
 */
app.get('/students', (req, res) => {
  res.json(students);
});

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: Get a student by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Student found
 *       404:
 *         description: Student not found
 */
app.get('/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const student = students.find(s => s.id === id);
  if (student) {
    res.json(student);
  } else {
    res.status(404).json({ error: 'Not Found' });
  }
});

/**
 * @swagger
 * /students/{id}:
 *   put:
 *     summary: Update a student by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               age:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Student updated successfully
 *       404:
 *         description: Student not found
 */
app.put('/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { name, age } = req.body;
  if (typeof name !== 'string' || !name.trim() || typeof age !== 'number' || age < 0) {
    return res.status(400).json({ error: 'Invalid student data' });
  }
  const index = students.findIndex(s => s.id === id);
  if (index !== -1) {
    students[index] = { id, name: name.trim(), age };
    res.json(students[index]);
  } else {
    res.status(404).json({ error: 'Not Found' });
  }
});

/**
 * @swagger
 * /students/{id}:
 *   delete:
 *     summary: Delete a student by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Student deleted successfully
 */
app.delete('/students/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const initialLength = students.length;
  students = students.filter(s => s.id !== id);
  if (students.length < initialLength) {
    res.sendStatus(204);
  } else {
    res.status(404).json({ error: 'Not Found' });
  }
});

// Optional root route
app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

// Start server
app.listen(3000, () => console.log('API running on http://localhost:3000'));
