export default function HospitalCard({ hospital, selected, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl cursor-pointer border transition
      ${selected ? "bg-green-500/30 border-green-400" : "bg-white/10 border-white/20"}`}
    >
      <h3 className="text-white font-bold">{hospital.name}</h3>
      <p className="text-white/70 text-sm">{hospital.city}</p>
    </div>
  );
}