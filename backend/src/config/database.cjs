const fs = require('node:fs');
const path = require('node:path');

const arquivoEnv = path.resolve(__dirname, '../../.env');
if (fs.existsSync(arquivoEnv)) process.loadEnvFile(arquivoEnv);

const host = process.env.DB_HOST || '127.0.0.1';
// O MySQL 8 pede a chave pública do servidor para conferir a senha.
// Isso só é liberado quando o banco está no próprio computador.
const bancoLocal = ['127.0.0.1', 'localhost'].includes(host);

const config = {
  host,
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USUARIO || 'root',
  password: process.env.DB_SENHA || '',
  database: process.env.DB_NOME || 'fichy',
  dialect: 'mysql',
  dialectOptions: bancoLocal ? { allowPublicKeyRetrieval: true } : {},
  logging: false,
  define: { underscored: true },
  seederStorage: 'sequelize',
};

module.exports = { development: config, test: config, production: config };
