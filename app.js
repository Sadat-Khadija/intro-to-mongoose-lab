const dotenv = require('dotenv')
dotenv.config();

const mongoose = require('mongoose');
// console.log(process.env.MONGODB_URI)
// console.log("connected")
const Customer = require('./model.js');

const prompt = require('prompt-sync')();



async function connectDb () {

    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        console.error('MongoDB connection string is missing. Set MONGODB_URI in your .env file.');
        process.exit(1);
    }

    try {
        await mongoose.connect(mongoUri);
        console.log('Welcome to the CRM') 
    } catch (error) {
        console.error('Re-try', error.message);
        process.exit(1);

    }
    
}

async function listCustomers() {
  const customers = await Customer.find().lean(); // Fetch all customers as plain JS objects
  if (customers.length === 0) {
    console.log('\n(No customers found)\n');
    return [];
  }

  console.log('\nList of customers:\n');
  // Print each customer's ID, name, and age
  customers.forEach(c =>
    console.log(`id: ${c._id} --  Name: ${c.name}, Age: ${c.age}`)
  );
  console.log('');
  return customers;
}



// Create a new customer
async function createCustomer() {
  console.log('\nCreating a customer');

  // Ask for the customer's name and age
  const name = prompt('Enter customer name: ').trim();
  const age = Number(prompt('Enter customer age: ').trim());

  // Simple input validation
  if (!name || Number.isNaN(age)) {
    console.log('Invalid input.\n');
    return;
  }

  // Save new customer to the database
  await Customer.create({ name, age });
  console.log('Customer created!\n');
}



// Update an existing customer

async function updateCustomer() {
  console.log('\nUpdating a customer');

  // Show current list of customers first
  const customers = await listCustomers();
  if (customers.length === 0) return;

  // Ask which customer to update (by ID)
  const id = prompt('Enter the id of the customer to update: ').trim();

  // Ask for the new name and age
  const newName = prompt('New name: ').trim();
  const newAge = Number(prompt('New age: ').trim());

  // Update the customer in MongoDB
  const result = await Customer.findByIdAndUpdate(id, { name: newName, age: newAge }, { new: true });

  // Let the user know if it worked
  if (result) {
    console.log('Customer updated!\n');
  } else {
    console.log('No customer found with that id.\n');
  }
}



// Delete a customer

async function deleteCustomer() {
  console.log('\nDeleting a customer');

  // Show list so the user can pick one to delete
  const customers = await listCustomers();
  if (customers.length === 0) return;

  // Ask for the ID of the customer to delete
  const id = prompt('Enter the id of the customer to delete: ').trim();

  // Delete the customer
  const result = await Customer.findByIdAndDelete(id);

  // Confirm result
  if (result) {
    console.log('Customer deleted!\n');
  } else {
    console.log('No customer found with that id.\n');
  }
}



// Main Menu - handles user choices

async function mainMenu() {
  

  let running = true; // Keeps the app running until user quits

  while (running) {
    // Display options
    console.log('What would you like to do?\n');
    console.log('  1. Create a customer');
    console.log('  2. View all customers');
    console.log('  3. Update a customer');
    console.log('  4. Delete a customer');
    console.log('  5. Quit\n');

    // Get user choice
    const choice = prompt('Enter a number: ').trim();

    // Match user input to the correct function
    switch (choice) {
      case '1':
        await createCustomer();
        break;
      case '2':
        await listCustomers();
        break;
      case '3':
        await updateCustomer();
        break;
      case '4':
        await deleteCustomer();
        break;
      case '5':
        running = false; // Stop loop
        break;
      default:
        console.log('Please enter a number from 1 to 5.\n');
    }
  }

  // When user quits, close MongoDB connection cleanly
  console.log('Exiting...');
  await mongoose.connection.close();
  process.exit(0);
}


// 
// Run the app when executed directly (not when imported for tests)
// 
if (require.main === module) {
  (async () => {
    await connectDb(); // Connect to MongoDB first
    await mainMenu();  // Start the menu
  })();
}

module.exports = {
  connectDb,
};
