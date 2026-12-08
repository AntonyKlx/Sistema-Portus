"use client";

import { useId } from "react";

export default function Input({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  icon: Icon,
  name,
  required,
  disabled,
}) {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-gray-700">
          {label}
        </label>
      )}
      <div className="input-icon-wrapper">
        {Icon && (
          <span className="input-icon">
            <Icon size={16} />
          </span>
        )}
        <input
          id={inputId}
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={`input ${Icon ? "input-with-icon" : ""} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        />
      </div>
    </div>
  );
}
