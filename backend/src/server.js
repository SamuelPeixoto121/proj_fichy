import app from './app.js';

const porta = process.env.PORT || 3000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Falta o JWT_SECRET (32 caracteres ou mais) no arquivo backend/.env');
  process.exit(1);
}

app.listen(porta, (erro) => {
  if (erro) throw erro;
  console.log(`Servidor do Fichy em http://localhost:${porta}`);
});
