interface RoomEntranceProps {
  opening: boolean;
  waiting: boolean;
  onEnter: () => void;
  onOpened: () => void;
}

export function RoomEntrance({ opening, waiting, onEnter, onOpened }: RoomEntranceProps) {
  return (
    <section
      className={`room-entrance${opening ? " room-entrance--opening" : ""}`}
      aria-labelledby="room-welcome"
      onAnimationEnd={(event) => {
        if (opening && event.currentTarget === event.target) onOpened();
      }}
    >
      <h1 id="room-welcome" className="sr-only">Welcome to Emmanuel’s room</h1>
      <div className="room-entrance__frame">
        <div className="room-entrance__opening">
          <button
            type="button"
            className="room-entrance__door"
            aria-label="Enter Emmanuel’s room"
            aria-disabled={waiting || opening}
            onClick={onEnter}
          >
            <span className="room-entrance__panel room-entrance__panel--upper" aria-hidden="true" />
            <span className="room-entrance__panel room-entrance__panel--lower" aria-hidden="true" />
            <span className="room-entrance__hinges" aria-hidden="true" />
            <span className="room-entrance__handle" aria-hidden="true" />
            <span className="room-entrance__plaque" aria-hidden="true">
              <span className="room-entrance__welcome">Welcome to</span>
              <span className="room-entrance__title font-display">Emmanuel’s<br />room</span>
            </span>
            <span className="room-entrance__action" aria-hidden="true">
              {waiting ? "Getting the room ready…" : "Enter the room"}
              {!waiting && <span className="room-entrance__arrow">→</span>}
            </span>
          </button>
        </div>
      </div>
      {waiting && <span className="sr-only" role="status">Getting the room ready</span>}
    </section>
  );
}
