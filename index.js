require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const API_URL = "https://api.earthmc.net/v4/";
const CHANNEL_ID = "1510296740052340908";
const TFMSUPDCHANNEL_ID = "1510313065457913926";
const THRESHOLD = 30;
const RESET_AT = 4000;
const UPDATE_INTERVAL = 5000;

let alerted = false;
let lastSent = 0;

const ts = () => `<t:${Math.floor(Date.now() / 1000)}:T>`; // ← Discord timestamp

async function checkVoteParty() {
  try {
    const res = await fetch(API_URL);
    const data = await res.json();

    const remaining = data.voteParty.numRemaining;
    console.log(
      `[${new Date().toLocaleTimeString()}] Votes remaining: ${remaining}`,
    );

    const now = Date.now();
    if (now - lastSent >= UPDATE_INTERVAL) {
      lastSent = now;
      const tfmsupdchannel = await client.channels.fetch(TFMSUPDCHANNEL_ID);
      await tfmsupdchannel.send(`${ts()} Votes remaining: **${remaining}**`);
    }

    if (remaining <= THRESHOLD && !alerted) {
      alerted = true;
      const channel = await client.channels.fetch(CHANNEL_ID);
      await channel.send(
        `🎉 ${ts()} Vote party incoming! Only **${remaining}** votes remaining!\n <@&1512760259859583036>`,
      );
      console.log("Alert sent! Waiting for vote party to reset...");
    }

    if (alerted && remaining >= RESET_AT) {
      alerted = false;
      console.log("Vote party reset detected. Watching again...");
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

client.once("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  setInterval(checkVoteParty, 340);
});

client.login(process.env.token);
