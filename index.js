"use strict";
/* بوت العدّ التنازلي للمناسبات — discord.js v14
   /countdown add اسم تاريخ [وقت]  ·  list  ·  remove
   العرض بـ Discord Timestamps فيتحدّث لحاله عند كل عضو، وعند حلول الموعد البوت يرسل إعلان بنفس الروم. */
const fs = require("fs"), path = require("path");
try { for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}
const { Client, GatewayIntentBits, Events, SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require("discord.js");

const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) { console.error("ضع DISCORD_TOKEN في ملف .env (انسخ .env.example إلى .env)"); process.exit(1); }
const OFF = Number.isFinite(Number(process.env.TZ_OFFSET)) && process.env.TZ_OFFSET !== "" ? Number(process.env.TZ_OFFSET) : 3; /* التاريخ والوقت اللي تكتبه يُفهم حسب هذا التوقيت */
const MAX_EVENTS = 25;

const DB = path.join(__dirname, "data.json");
let db = { guilds: {} };
try { db = JSON.parse(fs.readFileSync(DB, "utf8")); } catch {}
if (!db.guilds) db.guilds = {};
const save = () => { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DB); };
const G = id => db.guilds[id] || (db.guilds[id] = { events: [] });

/* "2026-12-31" + "23:59" → وقت UTC بالميلي ثانية، أو null لو التاريخ غلط */
function parse(date, time) {
  const d = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date.trim()), t = /^(\d{1,2}):(\d{2})$/.exec((time || "00:00").trim());
  if (!d || !t) return null;
  const [y, mo, da, h, mi] = [+d[1], +d[2], +d[3], +t[1], +t[2]];
  const x = new Date(Date.UTC(y, mo - 1, da, h, mi));
  if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== da || h > 23 || mi > 59) return null;
  return x.getTime() - OFF * 36e5;
}

const cmd = new SlashCommandBuilder().setName("countdown").setDescription("عدّ تنازلي للمناسبات")
  .addSubcommand(s => s.setName("add").setDescription("أضف مناسبة (للإدارة)")
    .addStringOption(o => o.setName("name").setDescription("اسم المناسبة").setMaxLength(60).setRequired(true))
    .addStringOption(o => o.setName("date").setDescription("التاريخ بصيغة 2026-12-31").setRequired(true))
    .addStringOption(o => o.setName("time").setDescription("الوقت بصيغة 23:59 (الافتراضي 00:00)")))
  .addSubcommand(s => s.setName("list").setDescription("المناسبات القادمة"))
  .addSubcommand(s => s.setName("remove").setDescription("احذف مناسبة (للإدارة)")
    .addStringOption(o => o.setName("name").setDescription("اسم المناسبة").setAutocomplete(true).setRequired(true)));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
const eph = content => ({ content, flags: MessageFlags.Ephemeral });
const sec = t => Math.floor(t / 1000);

client.on(Events.InteractionCreate, async i => {
  if (i.commandName !== "countdown" || !i.guildId) return;
  try {
    const g = G(i.guildId);
    if (i.isAutocomplete()) {
      const q = String(i.options.getFocused()).toLowerCase();
      return i.respond(g.events.filter(e => e.n.toLowerCase().includes(q)).slice(0, 25).map(e => ({ name: e.n.slice(0, 100), value: e.n.slice(0, 100) })));
    }
    if (!i.isChatInputCommand()) return;
    const sub = i.options.getSubcommand(), admin = i.memberPermissions.has(PermissionFlagsBits.ManageGuild);
    if (sub === "add") {
      if (!admin) return i.reply(eph("❌ تحتاج صلاحية Manage Server"));
      if (g.events.length >= MAX_EVENTS) return i.reply(eph(`❌ الحد الأقصى ${MAX_EVENTS} مناسبة`));
      const n = i.options.getString("name").trim(), t = parse(i.options.getString("date"), i.options.getString("time"));
      if (!n) return i.reply(eph("❌ اكتب اسم المناسبة"));
      if (t === null) return i.reply(eph("❌ صيغة التاريخ أو الوقت غلط. مثال: `2026-12-31` و `23:59`"));
      if (t <= Date.now()) return i.reply(eph("❌ هذا الموعد مرّ، اختر وقت بالمستقبل"));
      if (g.events.some(e => e.n.toLowerCase() === n.toLowerCase())) return i.reply(eph("❌ في مناسبة بنفس الاسم"));
      const me = i.guild.members.me;
      if (!i.channel?.permissionsFor(me)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages])) return i.reply(eph("❌ البوت ما يقدر يرسل بهذا الروم، اختر روم ثاني"));
      g.events.push({ n, t, ch: i.channelId, by: i.user.id }); save();
      return i.reply({ embeds: [new EmbedBuilder().setColor(0x8b5cf6).setTitle("⏳ " + n).setDescription(`الموعد: <t:${sec(t)}:F>\nباقي: <t:${sec(t)}:R>\n\nرح أعلن بهذا الروم لما يحين الموعد.`)] });
    }
    if (sub === "remove") {
      if (!admin) return i.reply(eph("❌ تحتاج صلاحية Manage Server"));
      const n = i.options.getString("name").toLowerCase(), k = g.events.findIndex(e => e.n.toLowerCase() === n);
      if (k < 0) return i.reply(eph("❌ ما لقيت هالمناسبة"));
      const [e] = g.events.splice(k, 1); save();
      return i.reply(eph(`🗑️ تم حذف **${e.n}**`));
    }
    const l = [...g.events].sort((a, b) => a.t - b.t);
    if (!l.length) return i.reply(eph("ما في مناسبات حالياً. الإدارة تضيف بـ `/countdown add`"));
    return i.reply({ embeds: [new EmbedBuilder().setColor(0x8b5cf6).setTitle("⏳ المناسبات القادمة").setDescription(l.map(e => `**${e.n}**\n<t:${sec(e.t)}:F> — <t:${sec(e.t)}:R>`).join("\n\n"))] });
  } catch (e) {
    console.error(e);
    if (i.isAutocomplete()) return;
    const m = eph("❌ صار خطأ، جرّب مرة ثانية");
    (i.deferred || i.replied ? i.followUp(m) : i.reply(m)).catch(() => {});
  }
});

/* ---------- الإعلان عند حلول الموعد (فحص كل 30 ثانية) ---------- */
let busy = false;
async function tick() {
  if (busy) return; busy = true;
  try {
    const now = Date.now(); let dirty = false;
    for (const [gid, g] of Object.entries(db.guilds)) {
      const due = g.events.filter(e => e.t <= now);
      if (!due.length) continue;
      for (const e of due) {
        const ch = await client.channels.fetch(e.ch).catch(() => null);
        if (ch && ch.isTextBased()) {
          const ok = await ch.send({ content: `<@${e.by}>`, embeds: [new EmbedBuilder().setColor(0x8b5cf6).setTitle("🎉 حان الموعد!").setDescription(`انتهى العدّ التنازلي لـ **${e.n}**`)], allowedMentions: { users: [e.by] } }).then(() => true).catch(() => false);
          if (!ok && now - e.t < 36e5) continue; /* جرّب مرة ثانية خلال ساعة لو فشل الإرسال */
        }
        g.events = g.events.filter(x => x !== e); dirty = true;
      }
    }
    if (dirty) save();
  } catch (e) { console.error("tick:", e.message); } finally { busy = false; }
}

client.once(Events.ClientReady, async c => {
  await c.application.commands.set([cmd.toJSON()]);
  console.log(`✅ ${c.user.tag} شغّال — التوقيت UTC${OFF >= 0 ? "+" : ""}${OFF}`);
  tick(); setInterval(tick, 30 * 1000);
});
process.on("unhandledRejection", e => console.error("unhandled:", e && e.message));
client.login(TOKEN);
