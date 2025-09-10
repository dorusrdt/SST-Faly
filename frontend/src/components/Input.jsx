import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";

export default function Input({
  type,
  value,
  onChange,
  placeholder = "placeholder",
  disabled = false,
  id,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const classes = `py-2 border-b border-gray-500 text-gray-500 w-full focus:outline-none${
    disabled ? " opacity-50 cursor-not-allowed" : ""
  }`;

  const isPasswordType = type === "password";

  return (
    <div className="relative w-full md:w-auto">
      <input
        id={id}
        className={classes}
        type={isPasswordType && showPassword ? "text" : type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        {...props}
      />

      {isPasswordType && isFocused && (
        <button
          type="button"
          className="absolute top-1/2 right-5 transform -translate-y-1/2"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <EyeOffIcon className="w-6 h-6 text-gray-600" />
          ) : (
            <EyeIcon className="w-6 h-6 text-gray-600" />
          )}
        </button>
      )}
    </div>
  );
}
