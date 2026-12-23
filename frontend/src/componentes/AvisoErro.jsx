// Ícone e texto juntos: o aviso não depende da cor escolhida para o app.
export default function AvisoErro({ children }) {
  return (
    <div role="alert">
      {children && (
        <p className="aviso-erro">
          <svg aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 7v6M12 17h.01" />
          </svg>
          {children}
        </p>
      )}
    </div>
  );
}
