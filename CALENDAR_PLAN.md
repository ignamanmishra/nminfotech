# Marketing Calendar — final plan

## Phase 1 (code ready; database aur function production par lage hue)
| Kya | Kahan |
|---|---|
| Colourful month calendar; date par click → us din ka poora plan | `/calendar` |
| Instagram, Facebook, YouTube, WhatsApp, hoarding, newspaper, camp, campaign, tasks, approval requests ek jagah | `/calendar` |
| Director approve / reject (reason ke saath), Mark done, date nikal gayi to laal | `/calendar` |
| Image / video / reel / PDF upload aur preview, ya Drive file link ka preview. Files `company/date/platform/` folder me (Supabase storage) | Add plan |
| Aaj kya jana hai, kitna approval me, kitna pending | Director Dashboard |
| Reminder emails: verified company Gmail se roz 10:00 AM, chune hue address par | Calendar → Reminder emails |

Chalu karne ke liye:
1. ~~Database migration~~ (ho gaya)
2. ~~`plan-reminders` function deploy~~ (ho gaya)
3. Code push (live site).
4. Calendar me reminder emails add karke ON karna.

## Phase 2 — aapke taraf se access chahiye
| Kya | Kya chahiye |
|---|---|
| Aapke Google Drive folder me date-wise folders (date → platform/campaign → media) | Google project me Drive API ON, aur Google se Drive permission dobara allow karna |
| Approve hone par Instagram / Facebook par auto publish | Meta App ID + App Secret, app review |
| WhatsApp broadcast asli me bhejna aur delivery report | WhatsApp Business (Cloud API) number + token; har message ka charge lagta hai |

## Phase 3 — menu saaf karna
Director Approval section me 17 items hain aur kai pages calendar jaisa hi kaam karte hain (pending, approved, rejected, scheduled, calendar). Inhe calendar ke filters me merge karna. Pages hatane se pehle aapki haan chahiye.

## Abhi ke rules
- Approval / rejection sirf director (database level par).
- Reminder tabhi jata hai jab company ne ON kiya ho; ek din me ek baar.
- Dusre pages ke records (hoarding, camp, etc.) calendar me dikhte hain, badlav unke apne page par hota hai.
