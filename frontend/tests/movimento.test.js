import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ligarToque } from '../src/utils/movimento.js';

let desligar;

beforeEach(() => {
  vi.useFakeTimers();
  document.body.innerHTML = '<button id="a"><span>Feito</span></button><button id="b" disabled></button><button id="c" class="cartao-topo"></button>';
  desligar = ligarToque();
});

afterEach(() => {
  desligar();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const avisar = (alvo, tipo) => alvo.dispatchEvent(new Event(tipo, { bubbles: true }));
const apertado = (id) => document.getElementById(id).hasAttribute('data-apertado');

test('o toque rápido segura o botão um instante e depois solta', () => {
  const texto = document.querySelector('#a span');
  avisar(texto, 'pointerdown');
  expect(apertado('a')).toBe(true);

  avisar(texto, 'pointerup');
  vi.advanceTimersByTime(100);
  expect(apertado('a')).toBe(true);
  vi.advanceTimersByTime(30);
  expect(apertado('a')).toBe(false);
});

test('solta quando o dedo vira rolagem da tela', () => {
  avisar(document.getElementById('a'), 'pointerdown');
  vi.advanceTimersByTime(500);
  expect(apertado('a')).toBe(true);

  avisar(window, 'pointercancel');
  vi.advanceTimersByTime(1);
  expect(apertado('a')).toBe(false);
});

test('não mexe em botão desligado nem no cartão de arrastar', () => {
  avisar(document.getElementById('b'), 'pointerdown');
  avisar(document.getElementById('c'), 'pointerdown');
  expect(apertado('b')).toBe(false);
  expect(apertado('c')).toBe(false);
});
