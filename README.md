<div dir="rtl">

# Discord Desktop RTL Patch

**תמיכה בעברית ובערבית (ימין לשמאל) באפליקציית הדסקטופ של Discord ב-Windows.**

הודעות שכתובות בעברית או בערבית מיושרות לימין, וגם תיבת הכתיבה. הודעות באנגלית נשארות משמאל לימין, וקוד תמיד נשאר LTR.

בהשראת [claude-desktop-rtl-patch](https://github.com/shraga100/claude-desktop-rtl-patch), כולל אפשרות להחלה אוטומטית אחרי כל עדכון של Discord.

## מה זה עושה

- **הודעות:** כל הודעה (וגם ציטוט של תשובה, embeds וכו') שיש בה עברית או ערבית מקבלת כיוון RTL. ההחלטה לפי האות הראשונה או לפי רוב האותיות, כך ש-"Hey, מה שלומך היום?" יוצא מימין, ו-"I said שלום to him" נשאר משמאל. הודעות בלי עברית לא נוגעים בהן בכלל.
- **תיבת הכתיבה:** כל שורה מקבלת כיוון לפי האות הראשונה שלה, תוך כדי הקלדה.
- **קוד, תיוגים (@) וקישורים** נשארים קריאים ולא מתהפכים.
- **לא צריך הרשאות מנהל, ולא צריך Node.js.**
- **נשאר אחרי עדכונים** בשתי שכבות: התיקון עצמו מחיל את עצמו על הגרסה החדשה ברגע ש-Discord מוריד עדכון, ובנוסף אפשר להפעיל משימה ברקע שבודקת כל 10 דקות.

## התקנה

1. הורידו את הקובץ [`DiscordRTL.ps1`](DiscordRTL.ps1) (כפתור Download raw).
2. לחצו עליו קליק ימני ובחרו **Run with PowerShell**.
   או ב-PowerShell, מהתיקייה שבה הקובץ:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\DiscordRTL.ps1
   ```
3. בתפריט בחרו **1** (התקנה). Discord ייסגר ויופעל מחדש עם התיקון.
4. מומלץ לבחור גם **4** (החלה אוטומטית אחרי עדכונים).

## התפריט

| # | אפשרות | מה זה עושה |
| :-: | :-- | :-- |
| 1 | Install RTL patch | מתקין את התיקון (Stable, PTB ו-Canary, מה שמותקן) |
| 2 | Restore original Discord | מחזיר את Discord למצב המקורי ומוחק הכל |
| 3 | Desktop shortcut | קיצור דרך "Update Discord RTL" להחלה מחדש בלחיצה |
| 4 | Enable auto re-patch | משימה מתוזמנת שבודקת כל 10 דקות ומחילה מחדש אחרי עדכון |
| 5 | Disable auto re-patch | מסיר את המשימה |
| 6 | Exit | יציאה |

אפשר גם בלי תפריט: `-Install`, `-Uninstall`, `-EnableAuto`, `-DisableAuto`, `-Shortcut`, `-Repatch`.

## הסרה

הריצו את הסקריפט ובחרו **2**. זה מחזיר את הקבצים המקוריים של Discord, מסיר את המשימה המתוזמנת ואת קיצור הדרך, ומוחק את `%APPDATA%\DiscordRTL`.

## איך זה עובד

Discord טוען את הקוד שלו מ-`%LOCALAPPDATA%\Discord\app-<גרסה>\resources\app.asar`. ההתקנה משנה את שמו ל-`discord-rtl-original.asar` ויוצרת לידו תיקייה `resources\app` עם טוען קטן (זו אותה שיטה ש-BetterDiscord ו-Vencord משתמשים בה היום). Electron טוען את התיקייה הזו כש-`app.asar` לא קיים. הטוען:

1. טוען את `%APPDATA%\DiscordRTL\rtl-main.js`, שמזריק CSS וסקריפט קטן לכל חלון של Discord.
2. מעביר את השליטה ל-Discord המקורי. אם משהו בתיקון נכשל, Discord עולה רגיל.
3. כש-Discord מוריד גרסה חדשה (אירוע `host-updated`, או ביציאה לצורך עדכון), הטוען מעתיק את עצמו לתיקיית הגרסה החדשה, כך שהיא עולה כבר עם התיקון.

המשימה המתוזמנת (אופציה 4) היא רשת ביטחון למקרים שזה לא קרה, למשל התקנה מחדש של Discord. אם Discord רק עלה (פחות מ-10 דקות), היא מפעילה אותו מחדש עם התיקון. אחרת היא מציגה התראה, והתיקון ייכנס בהפעלה הבאה.

## תקלות

- **מופיע "another mod is installed":** מותקן BetterDiscord, Vencord או מוד אחר שתופס את אותו מקום. התיקון לא ייגע כדי לא לשבור אותו.
- **Discord לא עולה:** הריצו את הסקריפט ובחרו 2 (הסרה), ואז 1.
- **לוג:** `%APPDATA%\DiscordRTL\patch.log`.

## ⚠️ הבהרה

התיקון משנה את אפליקציית Discord במחשב שלכם. שינוי של הלקוח אינו תואם את תנאי השימוש של Discord, כמו כל מוד אחר (BetterDiscord, Vencord). השימוש באחריותכם.

</div>

---

## English

Right-to-left (Hebrew/Arabic) support for the Discord desktop app on Windows. Messages containing RTL text are aligned right, the message box picks direction per line, English and code stay LTR. No admin rights or Node.js needed.

Download `DiscordRTL.ps1`, right-click → **Run with PowerShell**, choose **1** to install and **4** to keep it applied after Discord updates. Choose **2** to restore Discord.

It uses the `app.asar` shadow method (rename `app.asar`, add `resources/app/index.js` loader), injects CSS + a small MutationObserver script via `webContents.insertCSS` / `executeJavaScript`, and copies the loader into each new Discord version on `host-updated`. An optional scheduled task (every 10 min) is the fallback.

### Development

```
node tools/build.js           # builds DiscordRTL.ps1 from src/
npm test                      # unit tests
node test/renderer.check.js   # browser check against a mock Discord DOM (Playwright)
```

Edit files in `src/`, never `DiscordRTL.ps1` directly.

MIT License.
