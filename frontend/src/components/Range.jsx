export default function Input({
  type,
  value,
  onChange,
  placeholder = "placeholder",
  disabled = false,
}) {
  const classes = `py-4 border-b border-gray-500 text-gray-500 w-full focus:outline-none ${
    disabled ? "opacity-50 cursor-not-allowed" : ""
  }`;

  return (
    <input
      className={classes}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
    />
  );
}
