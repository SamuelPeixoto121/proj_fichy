import app from './app.js';

const porta = process.env.PORT || 3000;

app.listen(porta, (erro) => {
  if (erro) throw erro;
  console.log(`Servidor do Fichy em http://localhost:${porta}`);
});
