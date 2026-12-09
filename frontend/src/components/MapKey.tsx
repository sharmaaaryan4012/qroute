/** Explains the marks on the three coupling maps. Colors match TopologyGraph. */
export function MapKey() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 bg-panel px-4 py-2.5 text-[13px] text-muted">
      <span className="flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <circle cx="7" cy="7" r="6" fill="#e6e8ec" />
        </svg>
        Qubit the program uses
      </span>
      <span className="flex items-center gap-2">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <circle cx="7" cy="7" r="5.5" fill="#1a1d24" stroke="#3a3f4a" />
        </svg>
        Idle qubit
      </span>
      <span className="flex items-center gap-2">
        <span>SWAPs on a link</span>
        <span className="text-faint">few</span>
        <svg width="66" height="6" viewBox="0 0 66 6" aria-hidden="true">
          <rect x="0" y="1" width="20" height="4" fill="#d9a406" />
          <rect x="23" y="1" width="20" height="4" fill="#ea6a0c" />
          <rect x="46" y="1" width="20" height="4" fill="#dc2626" />
        </svg>
        <span className="text-faint">most</span>
      </span>
      <span className="hidden pointer-fine:inline">Hover a link to see its count.</span>
      <span className="hidden pointer-coarse:inline">Tap a link to see its count.</span>
    </div>
  );
}
