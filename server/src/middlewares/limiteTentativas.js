// Contador em memória: simples e suficiente para um único servidor.
export function limiteTentativas({ maximo, minutos, chave }) {
  const registros = new Map();
  const janela = minutos * 60 * 1000;

  return (req, res, next) => {
    const agora = Date.now();
    for (const [k, r] of registros) {
      if (r.fim <= agora) registros.delete(k);
    }

    const id = chave(req);
    const registro = registros.get(id) ?? { total: 0, fim: agora + janela };

    if (registro.total >= maximo) {
      const espera = Math.ceil((registro.fim - agora) / 1000);
      res.set('Retry-After', String(espera));
      return res.status(429).json({
        erro: `Muitas tentativas. Tente novamente em ${Math.ceil(espera / 60)} minuto(s).`,
      });
    }

    registro.total += 1;
    registros.set(id, registro);

    // Quem acerta não fica bloqueado.
    res.on('finish', () => {
      if (res.statusCode === 200) registros.delete(id);
    });

    next();
  };
}
