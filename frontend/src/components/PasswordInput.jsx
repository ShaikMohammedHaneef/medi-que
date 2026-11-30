
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function PasswordInput({
  label,
  name,
  value,
  onChange,
  placeholder = "",
  autoComplete,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      {label && (
        <label
          htmlFor={name}
          className="mb-1.5 block text-sm text-[#657386] dark:text-[#AAB4C2]"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={name}
          type={showPassword ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full rounded-lg border border-[#DAE0E7] bg-white px-3 py-2.5 pr-10 text-sm text-[#1D2530] outline-none focus:border-[#0B81B7] dark:border-[#4B5563] dark:bg-[#111827] dark:text-white"
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#657386] hover:text-[#0B81B7] dark:text-[#AAB4C2]"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}
