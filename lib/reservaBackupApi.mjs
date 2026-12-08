import { criarBackupReservas, listarBackupsReservas } from './reservaBackup.mjs';

// Em producao entram Prisma e autorizacao reais; nos testes, dubles dessas dependencias.
export function criarHandlersBackupReservas(prisma, autorizar) {
  return {
    async GET() {
      const { response } = await autorizar('backups');
      if (response) return response;

      try {
        return Response.json(await listarBackupsReservas(prisma), { status: 200 });
      } catch {
        return Response.json({ error: 'Erro ao buscar backups de reservas' }, { status: 500 });
      }
    },

    async POST() {
      const { response, session } = await autorizar('backups');
      if (response) return response;

      try {
        const backup = await criarBackupReservas(prisma, {
          solicitadoPor: session.user.name,
        });
        return Response.json(backup, { status: 201 });
      } catch {
        return Response.json({ error: 'Erro ao gerar backup de reservas' }, { status: 500 });
      }
    },
  };
}
