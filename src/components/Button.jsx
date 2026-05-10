export default function Button({ children, ...props }) {
  return (
    <button
      className="w-full p-3 rounded-xl bg-blue-500 hover:bg-blue-600 transition text-white font-semibold"
      {...props}
    >
      {children}
    </button>
  );
}