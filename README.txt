BSIT 1-2 Class Website
======================
Public site: index.html    Admin panel: admin.html (login required)

SETUP (one time)
1. Create a Supabase project, then Authentication > Users > Add user (your admin email + password, auto-confirm).
2. Open supabase/setup.sql, replace YOUR_ADMIN_EMAIL@example.com with that email, paste into SQL Editor, Run.
3. Put your Project URL + publishable key in js/config.js.
4. Authentication > turn OFF "Allow new users to sign up".
5. Deploy the whole folder (Vercel / Netlify / GitHub Pages). Log in at /admin.html.

Never put the secret / service_role key in this folder.
If js/config.js is empty, the site shows the fallback content in js/data.js.

Files: index.html | admin.html | css/ | js/config.js | js/supa.js | js/app.js | js/admin.js | js/data.js | supabase/setup.sql

CANCELLING A CLASS FOR ONE DAY
Admin > Cancelled classes > pick the date + subject (+ Lab A / Lab B / Everyone). The regular weekly schedule stays the same.
If you set up Supabase BEFORE this feature, run supabase/migration-add-cancellations.sql once in the SQL Editor.

MOVING A CLASS TO A DIFFERENT TIME FOR ONE DAY
Admin > Time changes > pick the date + subject + new start/end (and room if it changed). Regular schedule stays the same.
Run supabase/migration-add-time-changes.sql once in the SQL Editor.

NO CLASS DAYS (holiday / typhoon)
Admin > No class days > pick the date (or a range) and who it applies to. Every class on those dates shows as cancelled.
Run supabase/migration-add-no-class-days.sql once in the SQL Editor.

TO-DO CALENDAR (was Activities)
Admin > To-do > pick the date, the Kind and a title. Kinds: Activity (blue), GCR Activity (yellow), Quiz (green), Exam (red), Project (purple). Date is optional: leave it empty (and no deadline) for an item with no date, it stays under "No date" until students tick it. Any item can also have an optional Deadline date/time. It shows as "due Dec 5" on the item and feeds the "Next deadline" tile on the home page.
Students tick items off on the To-do page or the home page (saved on their own device). "To-do left" on the home page counts upcoming To-do items that are not ticked yet.

TO-BRING / PREPARE (was Reminders)
Admin > To-bring / Prepare > add what to bring or prepare (materials, or what to review for a quiz), with an optional note and time. Students tick items off when ready (saved on their own device).

If you set up Supabase BEFORE these changes, run supabase/migration-add-todo-kinds.sql once in the SQL Editor.

INTRO SPLASH
js/splash.js + the "Intro splash" block at the bottom of css/style.css. It plays on every page load (skipped for people who turned on "reduce motion").

MOCK QUIZ SPLASH
js/quizsplash.js + the "Mock Quiz splash" block at the bottom of css/style.css. Clicking Mock Quiz grows a "Quiz Hub" loading screen out of the button, then opens the quiz in the SAME tab. The quiz site's splash.js reads the layout from the URL hash (#splash=...), draws the identical screen and fades it out. Deploy both sites with these files for the handoff to be seamless.

QUIZ HUB -> BSIT HUB HANDOFF
js/hub-splash-arrive.js is loaded first in index.html. When someone presses "BSIT Hub" on the Quiz Hub, the Quiz Hub plays its splash and puts the layout in the URL hash (#splash=...). This file draws the identical screen on arrival and eases it out. In that case the hub's own intro splash is skipped so there is no double splash.

LIGHT / DARK TOGGLE
js/theme.js + the "Light / dark toggle button" block at the bottom of css/style.css. The site follows the device theme until someone presses the sun/moon button; after that their choice is remembered on that device.

SECURITY (what protects the site)
- The real lock is the database: everyone can only READ; only the admin login can add/edit/delete (RLS in supabase/setup.sql). Anything typed in someone's browser console only changes THEIR OWN screen (ticks, lab choice), never the real data or other students' screens.
- Run supabase/migration-harden.sql once in the SQL Editor (removes any write rights from the public role, adds size limits, only allows real http(s) links for the quiz URL).
- vercel.json adds browser security headers (Content-Security-Policy, no framing, nosniff, HTTPS only). Deploy the whole folder so Vercel picks it up.
- The Supabase library is now served from js/vendor/ (no CDN, can't be swapped under you). To update it: replace that file and the <script src> in index.html + admin.html.
- If you add a new inline <script> or load anything from a new website, the CSP in vercel.json will block it until you allow it there.
- Supabase dashboard: Authentication > turn OFF "Allow new users to sign up"; use a long unique admin password; never put the secret/service_role key anywhere in this folder.
