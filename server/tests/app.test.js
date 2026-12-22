import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('GET /api/saude', () => {
  it('responde que o servidor está funcionando', async () => {
    const resposta = await request(app).get('/api/saude');

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({ ok: true, app: 'Fichy' });
  });
});
