// Puts a full screen photo behind a page.
// image: file name inside the public folder, e.g. "/owner.jpg"
export default function PageBackground({ image, children }) {
  return (
    <div className="relative min-h-screen">
      {/* Fixed photo that covers the whole screen */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: `url('${image}')` }}
      />
      {/* Dark layer so the cards and text stay readable */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-indigo-950/80 via-slate-900/70 to-slate-900/80" />
      {children}
    </div>
  );
}