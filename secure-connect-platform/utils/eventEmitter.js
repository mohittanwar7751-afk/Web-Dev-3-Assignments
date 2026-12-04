
const EventEmitter = require("events");

const eventEmitter = new EventEmitter();

// User registration event
eventEmitter.on("userRegistered", (user) => {
    console.log("New user registered:", user.email);
});

// Note creation event
eventEmitter.on("noteCreated", (note) => {
    console.log("New note created:", note.title);
});

module.exports = eventEmitter;
