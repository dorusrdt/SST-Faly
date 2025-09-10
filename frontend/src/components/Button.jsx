export default function Button({
  children,
  onClick,
  type = "button",
  color = "blue",
  disabled = false,
  className = "",
  ...props
}) {
  const colorClasses = {
    blue: "bg-blue-500 hover:bg-blue-400 text-sm md:text-md xl:text-lg",
    red: "bg-red-500 hover:bg-red-400 text-sm md:text-md xl:text-lg",
    gray: "bg-gray-500 hover:bg-gray-400 text-sm md:text-md xl:text-lg ",
  };

  const classes = `${colorClasses[color] || colorClasses.blue} text-white font-semibold font-[Rubik] py-3 px-4 rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${className}`;

  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
