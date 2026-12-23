import { describe, it, expect } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { criarApp } from '../src/app.js';

process.env.JWT_SECRET = 'segredo-somente-para-os-testes-1234567890';

const supino = { id: 1, nome: 'Supino reto', grupoMuscular: 'Peito', instrucoes: 'Empurre a barra.' };
const app = criarApp({ usuarios: {}, exercicios: { findAll: async () => [supino] } });

describe('lista de exercícios', () => {
  it('só mostra para quem está logado', async () => {
    const resposta = await request(app).get('/api/exercicios');

    expect(resposta.status).toBe(401);
    expect(resposta.body.exercicios).toBeUndefined();
  });

  it('devolve os exercícios', async () => {
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: '1' });
    const resposta = await request(app).get('/api/exercicios').set('Cookie', `token=${token}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ exercicios: [supino] });
  });
});
