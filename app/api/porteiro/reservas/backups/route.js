import { prisma } from "@/lib/prisma";
import { autorizar } from "@/lib/authorize";
import { criarHandlersBackupReservas } from "@/lib/reservaBackupApi.mjs";

const handlers = criarHandlersBackupReservas(prisma, autorizar);

export async function GET() {
  return handlers.GET();
}

export async function POST() {
  return handlers.POST();
}
