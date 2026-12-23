// Confere antes de enviar, para um campo esquecido não gastar uma tentativa.
// A API confere tudo de novo.
export function validarLogin({ email, senha }) {
  return email.trim() && senha ? '' : 'Escreva o e-mail e a senha.';
}

export function validarCadastro({ nome, email, senha }) {
  if (nome.trim().length < 2) return 'Escreva seu nome.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Escreva um e-mail válido.';
  if (senha.length < 8) return 'A senha precisa ter pelo menos 8 letras ou números.';
  return '';
}
