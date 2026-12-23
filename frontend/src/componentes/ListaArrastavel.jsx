import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const INSTRUCOES = {
  draggable: 'Aperte espaço para pegar o exercício, use as setas para mover e espaço de novo para soltar. Esc cancela.',
};

// Lista que muda de ordem ao arrastar pela alça. Cada item precisa de "id" e "nome".
export default function ListaArrastavel({ itens, aoMudar, children }) {
  const sensores = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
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
      onDragEnd={soltar}
    >
      <SortableContext items={itens} strategy={verticalListSortingStrategy}>
        <ul className="lista">
          {itens.map((item) => (
            <ItemArrastavel key={item.id} item={item} podeMover={itens.length > 1}>
              {children}
            </ItemArrastavel>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}

function ItemArrastavel({ item, podeMover, children }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const alca = podeMover && (
    <button
      type="button"
      ref={setActivatorNodeRef}
      className="alca"
      {...attributes}
      {...listeners}
      aria-roledescription="item que muda de lugar"
      aria-label={`Mover ${item.nome}`}
    >
      <IconeAlca />
    </button>
  );

  return (
    <li
      ref={setNodeRef}
      className={isDragging ? 'arrastando' : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {children(item, alca)}
    </li>
  );
}

export function IconeAlca() {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}
