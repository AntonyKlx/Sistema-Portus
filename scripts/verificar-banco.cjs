const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { PrismaClient } = require('@prisma/client');

async function verificar() {
  if (!process.env.DATABASE_URL) {
    console.error('Falta configurar DATABASE_URL no arquivo .env do Portus.');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient();
  try {
    await prisma.$queryRaw`SELECT 1 AS conexao`;
    console.log('CONEXAO OK: o Portus conseguiu consultar o banco. Nenhum dado foi alterado.');
  } catch (erro) {
    const explicacoes = {
      P1000: 'O banco recusou o usuario ou a senha configurados.',
      P1001: 'Nao foi possivel alcancar o servidor. Confira o MySQL no XAMPP e a porta configurada.',
      P1002: 'O servidor demorou demais para responder.',
      P1003: 'O banco configurado nao foi encontrado.',
      P1010: 'O usuario configurado nao tem acesso ao banco.',
    };
    const codigo = erro.errorCode || erro.code;
    console.error('CONEXAO FALHOU: ' + (explicacoes[codigo] || 'Nao foi possivel consultar o banco.'));
    if (codigo) console.error('Codigo: ' + codigo);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

verificar().catch(() => {
  console.error('Nao foi possivel iniciar a verificacao. Confira a configuracao local do Portus.');
  process.exitCode = 1;
});
