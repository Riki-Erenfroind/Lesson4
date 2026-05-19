const fs = require('fs');
const readline = require('readline');

// הקמת ממשק לקבלת קלט מהטרמינל
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// פתיחת שאלה בצורה אסינכרונית למשתמש
rl.question('Please enter a file or folder path to delete: ', (targetPath) => {
    rl.close(); // סגירת הממשק מיד לאחר קבלת הקלט

    // 1. בדיקה אסינכרונית האם הנתיב קיים במערכת
    fs.access(targetPath, fs.constants.F_OK, (err) => {
        if (err) {
            // אם יש שגיאה (err), זה אומר שהנתיב לא קיים
            console.log('Error: The path does not exist.');
            return;
        }

        // 2. אם הנתיב קיים, נבדוק אסינכרונית האם מדובר בקובץ או בתיקייה
        fs.stat(targetPath, (err, stats) => {
            if (err) {
                console.error('An error occurred while fetching stats:', err.message);
                return;
            }

            if (stats.isFile()) {
                // 3. מחיקת קובץ בודד באופן אסינכרוני
                fs.unlink(targetPath, (err) => {
                    if (err) {
                        console.error('Error deleting file:', err.message);
                    } else {
                        console.log(`The file "${targetPath}" has been deleted successfully.`);
                    }
                });
            } 
            else if (stats.isDirectory()) {
                // 4. מחיקת תיקייה ותוכה באופן אסינכרוני
                fs.rm(targetPath, { recursive: true, force: true }, (err) => {
                    if (err) {
                        console.error('Error deleting folder:', err.message);
                    } else {
                        console.log(`The folder "${targetPath}" and its contents have been deleted.`);
                    }
                });
            }
        });
    });
});