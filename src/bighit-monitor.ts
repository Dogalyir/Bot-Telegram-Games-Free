import type { BigHitToursResponse, Schedule, Tour } from "./api-bighit.d";
import { db } from "./db";
import { BigHitTable } from "./db/db-schemas";
import { eq } from "drizzle-orm";
import { sendTelegramMessage } from "./telegram";

const BIGHIT_API_URL = "https://ibighit.com/api/customer/tours?artistSeq=7";

const TARGET_TOUR_SEQ = 5;
const TARGET_SCHEDULE_SEQ = 11412;

async function checkBigHitSchedule(chatId: string): Promise<void> {
  try {
    const response = await fetch(BIGHIT_API_URL);
    const data = (await response.json()) as BigHitToursResponse;

    const targetTour = data.item.tours.find(
      (t: Tour) => t.tourSeq === TARGET_TOUR_SEQ
    );

    if (!targetTour) {
      console.log(
        `⚠️  Tour con tourSeq=${TARGET_TOUR_SEQ} no encontrado en la API`
      );
      return;
    }

    const targetSchedule = targetTour.schedules.find(
      (s: Schedule) => s.scheduleSeq === TARGET_SCHEDULE_SEQ
    );

    if (!targetSchedule) {
      console.log(
        `⚠️  Schedule con scheduleSeq=${TARGET_SCHEDULE_SEQ} no encontrado en el tour`
      );
      return;
    }

    const ticketFields = [
      'ticketOpenDate',
      'ticketCloseDate',
      'ticketUrl',
      'ticketStatus'
    ] as const;

    const existingRecord = await db.query.BigHitTable.findFirst({
      where: (t, o) => o.eq(t.scheduleSeq, TARGET_SCHEDULE_SEQ),
    });

    if (!existingRecord) {
      await db.insert(BigHitTable).values({
        scheduleSeq: TARGET_SCHEDULE_SEQ,
        ticketOpenDate: targetSchedule.ticketOpenDate || null,
        ticketCloseDate: targetSchedule.ticketCloseDate || null,
        ticketUrl: targetSchedule.ticketUrl || null,
        ticketStatus: targetSchedule.ticketStatus || null,
      });
      console.log(
        `🆕 Nuevo schedule rastreado: ${targetTour.tourTitle} - ${targetSchedule.regionNm} (${targetSchedule.venueNm})`
      );
      return;
    }

    const changes: string[] = [];
    for (const field of ticketFields) {
      const currentValue = targetSchedule[field] || null;
      if (existingRecord[field] !== currentValue) {
        changes.push(`<b>${field}:</b> ${existingRecord[field]} → ${currentValue}`);
      }
    }

    if (changes.length > 0) {
      const message =
        `<b>🔔 Cambio en tickets detectado en BTS Tour</b>\n\n` +
        `<b>Tour:</b> ${targetTour.tourTitle}\n` +
        `<b>Fecha:</b> ${targetSchedule.tourDate}\n` +
        `<b>Ubicación:</b> ${targetSchedule.regionNm} - ${targetSchedule.venueNm}\n\n` +
        changes.join('\n') +
        `\n\n<i>Actualizado: ${new Date().toLocaleString("es-CO", { timeZone: "America/Bogota" })}</i>`;

      await sendTelegramMessage(chatId, message);

      await db
        .update(BigHitTable)
        .set({
          ticketOpenDate: targetSchedule.ticketOpenDate || null,
          ticketCloseDate: targetSchedule.ticketCloseDate || null,
          ticketUrl: targetSchedule.ticketUrl || null,
          ticketStatus: targetSchedule.ticketStatus || null,
        })
        .where(eq(BigHitTable.scheduleSeq, TARGET_SCHEDULE_SEQ));

      console.log(
        `📢 Notificación enviada: cambios detectados en schedule ${TARGET_SCHEDULE_SEQ}`
      );
    }
  } catch (error) {
    console.error("❌ Error al verificar el estado de BigHit:", error);
  }
}

export async function startBigHitMonitoring(chatId: string): Promise<void> {
  console.log("🚀 Iniciando monitoreo de BigHit BTS Tours...");

  await checkBigHitSchedule(chatId);

  setInterval(() => checkBigHitSchedule(chatId), 60000);
}
