const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = 'output.txt';
const CURRENT_DIR = './';

try {
    // 1. קריאת רשימת הקבצים והתיקיות בנתיב הנוכחי
    const files = fs.readdirSync(CURRENT_DIR);
    let resultText = '';

    files.forEach(file => {
        // מדלג על קובץ הפלט עצמו כדי למנוע קריאה וכתיבה בלולאה אינסופית
        if (file === OUTPUT_FILE) {
            return;
        }

        const fullPath = path.join(CURRENT_DIR, file);

        try {
            // 2. שליפת מידע וסטטוס על הנתיב
            const stats = fs.statSync(fullPath);
            const ext = path.extname(file);
            const updatedTime = stats.mtime; // תאריך שינוי אחרון

            // בדיקה האם מדובר בקובץ רגיל
            if (stats.isFile()) {
                const content = fs.readFileSync(fullPath, 'utf-8');
                
                resultText += `--- קובץ ---\n`;
                resultText += `שם: ${file}\n`;
                resultText += `סוג: ${ext || 'אין סיומת'}\n`;
                resultText += `תאריך עדכון: ${updatedTime}\n`;
                resultText += `תוכן:\n${content}\n\n`;

            // בדיקה האם מדובר בתיקייה (האתגר)
            } else if (stats.isDirectory()) {
                // קריאת הקבצים שנמצאים בתוך תת-התיקייה הזו
                const subFiles = fs.readdirSync(fullPath);
                
                resultText += `--- תיקייה ---\n`;
                resultText += `שם התיקייה: ${file}\n`;
                resultText += `תאריך עדכון: ${updatedTime}\n`;
                resultText += `קבצים בתוך התיקייה: ${subFiles.join(', ') || 'תיקייה ריקה'}\n\n`;
            }
            
        } catch (err) {
            console.error(`שגיאה בעיבוד ${file}:`, err.message);
        }
    });

    // 3. כתיבת כל הנתונים שנאספו לקובץ הפלט
    fs.writeFileSync(OUTPUT_FILE, resultText, 'utf-8');
    console.log(`המידע המעודכן נכתב בהצלחה ל-${OUTPUT_FILE}`);

} catch (error) {
    console.error("שגיאה כללית בקריאת התיקייה:", error.message);
}