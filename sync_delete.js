const fs = require('fs');
const readline = require('readline');

// הקמת ממשק לקריאת נתונים מחלון הטרמינל (CMD)
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// פתיחת שאלה לקבלת נתיב מהמשתמש
rl.question('Please enter a file or folder path to delete: ', (targetPath) => {
    // סגירת ממשק הקלט מיד עם קבלת התשובה
    rl.close();

    // 1. בדיקה סינכרונית האם הנתיב שהמשתמש הזן בכלל קיים במערכת
    if (!fs.existsSync(targetPath)) {
        console.log('Error: The path does not exist.');
        return;
    }

    try {
        // 2. שליפת פרטי הנתיב כדי לדעת האם מדובר בקובץ או בתיקייה
        const stats = fs.statSync(targetPath);

        if (stats.isFile()) {
            // מחיקת קובץ בודד במערכת
            fs.unlinkSync(targetPath);
            console.log(`The file "${targetPath}" has been deleted successfully.`);
        } 
        else if (stats.isDirectory()) {
            // מחיקת תיקייה שלמה
            fs.rmSync(targetPath, { recursive: true, force: true });
            console.log(`The folder "${targetPath}" and its contents have been deleted.`);
        }
    } catch (err) {
        console.error('An error occurred during deletion:', err.message);
    }
});