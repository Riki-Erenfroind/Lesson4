const fs = require('fs');
const path = require('path');

const OUTPUT_FILE = 'output.txt';
const CURRENT_DIR = './';

// 1. קריאת התיקייה הראשית באופן אסינכרוני
fs.readdir(CURRENT_DIR, (err, files) => {
    if (err) {
        console.error("שגיאה בקריאת התיקייה:", err.message);
        return;
    }

    // סינון קובץ הפלט מראש כדי שלא נקרא ונכתוב אליו
    const filteredFiles = files.filter(file => file !== OUTPUT_FILE);
    
    // אם התיקייה ריקה, נכתוב קובץ ריק ונסיים
    if (filteredFiles.length === 0) {
        fs.writeFile(OUTPUT_FILE, 'התיקייה ריקה.', 'utf-8', () => {});
        return;
    }

    let resultText = '';
    let completedCount = 0; // מונה שיעזור לנו לדעת מתי כולם סיימו

    // עוברים על כל קובץ ברשימה המסוננת
    filteredFiles.forEach(file => {
        const fullPath = path.join(CURRENT_DIR, file);

        // 2. קבלת סטטוס הקובץ באופן אסינכרוני (בדיקה אם זה קובץ או תיקייה)
        fs.stat(fullPath, (err, stats) => {
            if (err) {
                console.error(`שגיאה בקבלת סטטוס עבור ${file}:`, err.message);
                checkCompletion(); // גם בשגיאה חייבים לקדם את המונה כדי לא להיתקע
                return;
            }

            const ext = path.extname(file);
            const updatedTime = stats.mtime; // תאריך עדכון

            if (stats.isFile()) {
                // 3. קריאת תוכן הקובץ באופן אסינכרוני
                fs.readFile(fullPath, 'utf-8', (err, content) => {
                    if (!err) {
                        resultText += `--- קובץ אסינכרוני ---\n`;
                        resultText += `שם: ${file}\n`;
                        resultText += `סוג: ${ext || 'אין סיומת'}\n`;
                        resultText += `תאריך עדכון: ${updatedTime}\n`;
                        resultText += `תוכן:\n${content}\n\n`;
                    }
                    checkCompletion(); // הקובץ סיים את כל התהליך שלו
                });
            } 
            else if (stats.isDirectory()) {
                // אתגר: קריאת קבצים בתוך תת-תיקייה באופן אסינכרוני
                fs.readdir(fullPath, (err, subFiles) => {
                    if (!err) {
                        resultText += `--- תיקייה אסינכרונית ---\n`;
                        resultText += `שם התיקייה: ${file}\n`;
                        resultText += `תאריך עדכון: ${updatedTime}\n`;
                        resultText += `קבצים בתוכה: ${subFiles.join(', ') || 'תיקייה ריקה'}\n\n`;
                    }
                    checkCompletion(); // התיקייה סיימה את כל התהליך שלה
                });
            } else {
                // אם זה לא קובץ ולא תיקייה (למשל נתיב מיוחד אחר)
                checkCompletion();
            }
        });
    });

    // פונקציית עזר שרצה בכל פעם שקובץ כלשהו מסיים את העיבוד שלו
    function checkCompletion() {
        completedCount++;
        // רק כשכמות הקבצים שסיימו שווה בדיוק לכמות הקבצים הכוללת - נכתוב את הקובץ!
        if (completedCount === filteredFiles.length) {
            // 4. כתיבה אסינכרונית של קובץ הפלט הסופי
            fs.writeFile(OUTPUT_FILE, resultText, 'utf-8', (err) => {
                if (err) {
                    console.error("שגיאה בכתיבת קובץ הפלט:", err.message);
                } else {
                    console.log(`המידע האסינכרוני נכתב בהצלחה לקובץ ${OUTPUT_FILE}`);
                }
            });
        }
    }
});