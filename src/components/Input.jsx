export default function Input({ ...props }) {
  return (
    <input
      className="w-full p-3 rounded-xl bg-white/20 backdrop-blur border border-white/30 text-white placeholder-white/60 focus:outline-none"
      {...props}
    />
  );
}