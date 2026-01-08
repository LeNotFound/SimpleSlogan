const express = require('express');
const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server);
const readline = require('readline');

// Serve static files from 'public' directory
app.use(express.static('public'));

// Default state
let currentText = ["WAITING", "FOR", "INPUT..."];

io.on('connection', (socket) => {
  // Send current text to new connections immediately
  socket.emit('update_text', currentText);
});

// Setup CLI input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('--- SimpleSlogan System Ready ---');
console.log('Open http://localhost:3000 in your browser.');
console.log('Commands:');
console.log('  upd <text>  : Update the screen. Use spaces to separate lines.');
console.log('  exit        : Stop the server.');
console.log('---------------------------------');

rl.on('line', (line) => {
  const input = line.trim();
  
  if (input.startsWith('upd ')) {
    const rawArgs = input.substring(4);
    if (rawArgs.length > 0) {
      // Split by space to create lines
      currentText = rawArgs.split(' ').filter(s => s.length > 0);
      io.emit('update_text', currentText);
      console.log(`> Updated: ${currentText.join(' \ ')}`);
    }
  } else if (input === 'exit') {
    console.log('Shutting down...');
    process.exit(0);
  } else {
    // If user types something without 'upd', just remind them or do nothing
    // Optional: Allow typing without 'upd' if desired, but sticking to spec.
    console.log('Unknown command. Use: upd <text>');
  }
  process.stdout.write('> '); 
});

// Initial prompt
process.stdout.write('> ');

server.listen(3000, () => {
  // Server started logic handled above
});
