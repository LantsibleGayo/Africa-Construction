export default function AdminLoading() {
  return (
    <div className="admin-page" aria-busy="true" aria-live="polite">
      <div className="a-skel">
        <div className="sk-h" />
        <div className="sk-cards">
          <div className="sk-card" />
          <div className="sk-card" />
          <div className="sk-card" />
          <div className="sk-card" />
        </div>
        <div className="sk-row" />
        <div className="sk-row" />
      </div>
    </div>
  );
}
