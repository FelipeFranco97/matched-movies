import "./UserSelector.css";

export default function UserSelector({ onSelect }) {
  return (
    <div className="user-selector">
      <h1 className="user-selector__title">¿Quién está viendo?</h1>
      <p className="user-selector__subtitle">Elige tu perfil para ver tu catálogo y tu lista.</p>
      <div className="user-selector__buttons">
        <button type="button" className="user-selector__btn" onClick={() => onSelect("pau")}>
          Pau
        </button>
        <button type="button" className="user-selector__btn" onClick={() => onSelect("pipe")}>
          Pipe
        </button>
      </div>
    </div>
  );
}
