# Event Countdown Bot

> A Discord event countdown bot: staff add an event with /countdown add (name, date and time) and the countdown is shown with Discord Timestamps, so it updates by itself for every member (in 3 days, in 1 hour...). When the time arrives the bot posts an announcement in the same channel. It has /countdown list and remove with autocomplete, up to 25 events per server.

[🌐 Live page / صفحة المشروع](https://ahmadds.qzz.io/w/countdown-bot) · [⬇️ Download / تحميل](https://ahmadds.qzz.io/files/countdown_bot.zip)

**Version:** 1.0.0  
**Language:** JavaScript  
`Discord` `Bot` `JavaScript` `Node.js` `discord.js` `Slash Commands` `Countdown` `Events` `Timestamps` `Scheduler`

## 🚀 Setup
1. Download the project and extract it, then install Node.js (18 or newer) on your PC, or make sure it's on your hosting
2. Create a bot in the Discord Developer Portal and copy its token (no special intents needed)
3. Invite it to your server with the `bot` and `applications.commands` scopes plus View Channel and Send Messages in the channel where you add the event
4. Copy `.env.example` to `.env` and put the token in `DISCORD_TOKEN`
5. Open a terminal in the project folder, then install the packages with the {{Install packages command}}
6. Start it with the {{Run command}}
7. Set your offset from UTC in `TZ_OFFSET` (default 3): the date and time you type are read by it
8. Staff (Manage Server): `/countdown add` with the name, a date like `2026-12-31` and a time like `23:59`, and `/countdown remove` to delete. The announcement is sent to the channel you added it from
9. Everyone: `/countdown list` shows the upcoming events

```bash
# Install packages command
npm install
# Run command
node index.js
```

## 🚀 طريقة التشغيل
1. نزّل المشروع وفك الضغط عنه، وثبّت Node.js (الإصدار 18 أو أحدث) على جهازك أو تأكد إنه مثبت على الاستضافة
2. أنشئ بوتًا من Discord Developer Portal وانسخ التوكن (ما يحتاج Intents خاصة)
3. ادعُ البوت للسيرفر بصلاحيتي `bot` و`applications.commands` مع صلاحيات View Channel وSend Messages بالروم اللي تضيف فيه المناسبة
4. انسخ ملف `.env.example` إلى `.env` وضع التوكن في `DISCORD_TOKEN`
5. افتح الـ cmd داخل مجلد المشروع، ثم نزّل الحزم عن طريق {{أمر تثبيت الحزم}}
6. شغّل المشروع عن طريق {{أمر التشغيل}}
7. اضبط فرق توقيتك عن UTC في `TZ_OFFSET` (الافتراضي 3): التاريخ والوقت اللي تكتبه يُفهم حسبه
8. للإدارة (صلاحية Manage Server): `/countdown add` مع الاسم والتاريخ بصيغة `2026-12-31` والوقت بصيغة `23:59`، و`/countdown remove` للحذف. الإعلان يُرسل بنفس الروم اللي أضفت منه
9. للجميع: `/countdown list` لعرض المناسبات القادمة

## 📝 بالعربي

**بوت العدّ التنازلي للمناسبات**

بوت ديسكورد عدّ تنازلي للمناسبات: الإدارة تضيف مناسبة بأمر /countdown add مع الاسم والتاريخ والوقت، ويظهر العدّ بـ Discord Timestamps فيتحدّث لحاله عند كل عضو (باقي 3 أيام، بعد ساعة...). لما يحين الموعد البوت يرسل إعلان بنفس الروم. فيه /countdown list وremove مع إكمال تلقائي، وأقصى 25 مناسبة بكل سيرفر.

---
Made with ❤️ — more projects at https://ahmadds.qzz.io

📦 [All versions / كل الإصدارات](https://github.com/lnmx7/countdown-bot/releases)
