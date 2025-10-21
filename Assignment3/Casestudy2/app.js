const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors'); // Added for handling cross-origin requests

// Task1: initiate app
const app = express();
const PORT = 3000;

// --- Middleware ---
// Use CORS to allow requests from different origins (like a frontend dev server)
app.use(cors());
// Use express.json() to parse incoming JSON request bodies
app.use(express.json());
// Serve static frontend files
app.use(express.static(path.join(__dirname + '/dist/FrontEnd')));

// --- Task2: create mongoDB connection ---
// Connect to MongoDB (replace 'employeeDB' with your database name)
mongoose.connect('mongodb://localhost:27017/employeeDB')
  .then(() => {
    console.log('Successfully connected to MongoDB');
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err);
  });

// --- Mongoose Schema and Model ---
// Based on your request body format
const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: { type: String },
  position: { type: String },
  salary: { type: Number }
});

// The model is the constructor for our documents
const Employee = mongoose.model('Employee', EmployeeSchema);

// --- Task 2: write api with error handling ---

// TODO: get data from db using api '/api/employeelist'
app.get('/api/employeelist', async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).send(employees);
  } catch (error) {
    res.status(500).send({ message: 'Error fetching employee list', error: error.message });
  }
});

// TODO: get single data from db using api '/api/employeelist/:id'
app.get('/api/employeelist/:id', async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).send({ message: 'Employee not found' });
    }
    res.status(200).send(employee);
  } catch (error) {
    res.status(500).send({ message: 'Error fetching employee', error: error.message });
  }
});

// TODO: send data to db using api '/api/employeelist'
// Request body format:{name:'',location:'',position:'',salary:''}
app.post('/api/employeelist', async (req, res) => {
  try {
    // Create a new employee document from the request body
    const newEmployee = new Employee({
      name: req.body.name,
      location: req.body.location,
      position: req.body.position,
      salary: req.body.salary
    });
    
    // Save the new employee to the database
    const savedEmployee = await newEmployee.save();
    
    // Send back the saved employee with a 201 (Created) status
    res.status(201).send(savedEmployee);
  } catch (error) {
    // Send a 400 (Bad Request) if validation fails
    res.status(400).send({ message: 'Error saving employee', error: error.message });
  }
});

// TODO: delete a employee data from db by using api '/api/employeelist/:id'
app.delete('/api/employeelist/:id', async (req, res) => {
  try {
    const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
    
    if (!deletedEmployee) {
      return res.status(404).send({ message: 'Employee not found, nothing to delete' });
    }
    
    // Send back the deleted document
    res.status(200).send(deletedEmployee);
  } catch (error) {
    res.status(500).send({ message: 'Error deleting employee', error: error.message });
  }
});

// TODO: Update a employee data from db by using api '/api/employeelist'
// Request body format:{_id:'', name:'',location:'',position:'',salary:''}
// NOTE: For a PUT request to a collection, the ID must be in the body.
app.put('/api/employeelist', async (req, res) => {
  try {
    // We need the _id from the body to know which document to update
    const { _id, ...updateData } = req.body;

    if (!_id) {
      return res.status(400).send({ message: '_id is required in the request body to update' });
    }

    // Find the employee by their _id and update them with the new data
    // { new: true } ensures the updated document is returned
    const updatedEmployee = await Employee.findByIdAndUpdate(_id, updateData, { new: true, runValidators: true });

    if (!updatedEmployee) {
      return res.status(404).send({ message: 'Employee not found, nothing to update' });
    }

    res.status(200).send(updatedEmployee);
  } catch (error) {
    res.status(500).send({ message: 'Error updating employee', error: error.message });
  }
});

//! dont delete this code. it connects the front end file.
app.get('/*', function (req, res) {
  res.sendFile(path.join(__dirname + '/dist/Frontend/index.html'));
});

// --- Task1: run server at 3000 ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:3000`);
});



