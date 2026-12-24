import { useNavigate } from 'react-router-dom';
import { useAcao } from './useAcao.js';
import { comecarTreino } from '../servicos/api.js';

export function useComecarTreino() {
  const navegar = useNavigate();
  const { erro, ocupado, executar } = useAcao();

  const comecar = (fichaId) => executar(async () => {
    const { id } = await comecarTreino(fichaId);
    navegar(`/treino/${id}`);
  });

  return { erro, ocupado, comecar };
}
