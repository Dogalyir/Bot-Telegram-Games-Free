import type { FilterGames } from "./src/api-gamer";
import { db } from "./src/db";
import { GamerTable } from "./src/db/db-schemas";
import { startNequiMonitoring } from "./src/nequi-monitor";
import { startBigHitMonitoring } from "./src/bighit-monitor";
import { sendTelegramPhoto } from "./src/telegram";
import "./src/db/migrate";

const urlGamer = new URL("https://www.gamerpower.com/api/filter");
urlGamer.searchParams.set("platform", "epic-games-store.steam");
urlGamer.searchParams.set("type", "game");
urlGamer.searchParams.set("sort", "popularity");

async function main() {
  const reqGamer = await fetch(urlGamer);
  const jsonGamer = (await reqGamer.json()) as FilterGames[];

  for (const game of jsonGamer) {
    const findGame = await db.query.GamerTable.findFirst({
      where: (t, o) => o.eq(t.id, game.id),
    });

    if (findGame) {
      // EXISTE EL JUEGO
      console.log("Existe el juego putos", game.title);
      continue;
    }
    // NO EXISTE EL JUEGO
    await db.insert(GamerTable).values({ id: game.id });

    await sendTelegramPhoto(
      "@GamerPowerDogalyir",
      game.image,
      `<b>${game.title}</b>\n\n${game.description}\n<i>🎮 Plataforma:</i> ${game.platforms}`.trim(),
      {
        inline_keyboard: [
          [
            {
              text: "🎁 Reclamar",
              url: game.open_giveaway,
            },
          ],
        ],
      }
    );
  }
}

await main();

setInterval(() => main().then(), 3600000);

// Start Nequi monitoring if NEQUI environment variable is set
if (process.env.NEQUI) {
  console.log("🔍 Variable NEQUI detectada, iniciando monitoreo de Nequi...");
  await startNequiMonitoring(process.env.NEQUI);
} else {
  console.log("ℹ️  Variable NEQUI no detectada, monitoreo de Nequi desactivado");
}

// Start BigHit monitoring if BIGHIT environment variable is set
if (process.env.BIGHIT) {
  console.log("🔍 Variable BIGHIT detectada, iniciando monitoreo de BigHit...");
  await startBigHitMonitoring(process.env.BIGHIT);
} else {
  console.log("ℹ️  Variable BIGHIT no detectada, monitoreo de BigHit desactivado");
}

