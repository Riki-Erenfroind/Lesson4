const fs = require('fs');
const path = require('path');

// נגדיר קבועים לשם קובץ הפלט ולתיקייה הנוכחית
const OUTPUT_FILE = 'output.txt';
const CURRENT_DIR = './';

try {
    // קריאת רשימת הקבצים בתיקייה הנוכחית
    const files = fs.readdirSync(CURRENT_DIR);
    
    console.log("הקבצים שנמצאו בתיקייה:");
    files.forEach(file => {
        console.log(file);
    });

} catch (error) {
    console.error("שגיאה בקריאת התיקייה:", error.message);
}

