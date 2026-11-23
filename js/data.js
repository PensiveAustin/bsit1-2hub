// ===== FALLBACK CONTENT =====
// Once Supabase is connected (js/config.js), the site reads from the database and you manage
// content at /admin.html instead. This file is only used when Supabase is NOT configured.
const QUIZ_URL = "https://bsit1-2review.vercel.app";  // mock quiz link (also used if the admin quiz link is left empty)
// t = Important | Class | Event   d = date (YYYY-MM-DD)
const ANN = [
 {t:"Important",d:"2026-11-23",h:"[Announcement title]",b:"[Announcement details go here. Keep it short and clear.]",by:"[Officer / Instructor]"},
 {t:"Class",d:"2026-11-20",h:"[Announcement title]",b:"[Announcement details go here.]",by:"[Officer / Instructor]"},
 {t:"Event",d:"2026-11-18",h:"[Announcement title]",b:"[Announcement details go here.]",by:"[Officer / Instructor]"},
 {t:"Class",d:"2026-11-15",h:"[Announcement title]",b:"[Announcement details go here.]",by:"[Officer / Instructor]"}];
// k = ev (activity, blue) | dl (deadline, yellow)
const EV = [
 {d:"2026-11-27",k:"ev",h:"[Activity name]"},{d:"2026-12-04",k:"dl",h:"[Deadline name]"},
 {d:"2026-12-11",k:"ev",h:"[Activity name]"},{d:"2026-12-18",k:"dl",h:"[Deadline name]"},{d:"2026-12-22",k:"ev",h:"[Activity name]"}];
// g = 1 (Due soon) | 2 (Bring / prepare)   id must be unique
const REM = [
 {g:1,id:"a",h:"[Submit requirement]",s:"Due [DATE]"},{g:1,id:"b",h:"[Project deadline]",s:"Due [DATE]"},{g:1,id:"c",h:"[Payment / contribution]",s:"Until [DATE]"},
 {g:2,id:"d",h:"[Item to bring]",s:"For [ACTIVITY]"},{g:2,id:"e",h:"[Uniform / dress code]",s:"On [DATE]"},{g:2,id:"f",h:"[Materials to prepare]",s:"For [SUBJECT]"}];
// ==================================
