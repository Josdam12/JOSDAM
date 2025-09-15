import React from "react";

export const Button = ({ children, onClick, className, variant = "default", ...props }) => {
  const baseStyle =
    "px-4 py-2 rounded text-white font-medium shadow transition duration-200";

  const variants = {
    default: "bg-blue-600 hover:bg-blue-700",
    outline: "border border-blue-600 text-blue-600 bg-transparent hover:bg-blue-100",
  };

  return (
    <button
      onClick={onClick}
      className={`${baseStyle} ${variants[variant]} ${className || ""}`}
      {...props}
    >
      {children}
    </button>
  );
};
