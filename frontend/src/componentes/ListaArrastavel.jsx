import { DndContext, KeyboardSensor, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const INSTRUCOES = {
  draggable: 'Aperte espaço para pegar o exercício, use as setas para mover e espaço de novo para soltar. Esc cancela.',
};

// Enter abre o exercício, então só o espaço pega para mover.
const TECLAS = { start: ['Space'], cancel: ['Escape'], end: ['Space', 'Enter'] };

// Lista que muda de ordem ao segurar e arrastar. Cada item precisa de "id" e "nome".
// "children" recebe o item e o que colocar no botão que serve de pegador.
export default function ListaArrastavel({ itens, aoMudar, children }) {
  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // No celular é preciso segurar um instante; assim, passar o dedo só rola a tela.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: TECLAS })
  );
  const posicao = (id) => itens.findIndex((i) => i.id === id);
  const nome = (id) => itens[posicao(id)].nome;

  // Lidos em voz alta para quem usa leitor de tela.
  const avisos = {
    onDragStart: ({ active }) => `${nome(active.id)}, posição ${posicao(active.id) + 1}.`,
    onDragOver: ({ active, over }) => over && `${nome(active.id)} vai para a posição ${posicao(over.id) + 1}.`,
    onDragEnd: ({ active, over }) => over && `${nome(active.id)} ficou na posição ${posicao(over.id) + 1}.`,
    onDragCancel: ({ active }) => `${nome(active.id)} voltou para o lugar.`,
  };

  function soltar({ active, over }) {
    if (over && active.id !== over.id) aoMudar(arrayMove(itens, posicao(active.id), posicao(over.id)));
  }

  return (
    <DndContext
      sensors={sensores}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      accessibility={{ announcements: avisos, screenReaderInstructions: INSTRUCOES }}
      onDragStart={() => navigator.vibrate?.(15)}
      onDragEnd={soltar}
    >
      <SortableContext items={itens} strategy={verticalListSortingStrategy}>
        <ul className="cartoes">
          {itens.map((item) => (
            <ItemArrastavel key={item.id} item={item}>
              {children}
            </ItemArrastavel>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function ItemArrastavel({ item, children }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: item.id });
  const pegador = {
    ref: setActivatorNodeRef,
    'aria-describedby': attributes['aria-describedby'],
    ...listeners,
  };

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? 'cartao arrastando' : 'cartao'}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <div className="cartao-corpo">{children(item, pegador)}</div>
    </li>
  );
}
