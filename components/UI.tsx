import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: LucideIcon;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  icon: Icon, 
  isLoading,
  className = '',
  ...props 
}) => {
  // 3D Button Styles
  const baseStyle = "inline-flex items-center justify-center px-6 py-3 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide text-sm shadow-lg";
  
  const variants = {
    // Gradient Green 3D
    primary: "bg-gradient-to-b from-emerald-400 to-emerald-600 text-white border-t border-emerald-300 shadow-emerald-900/50 hover:to-emerald-500",
    // Glassy White
    secondary: "bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 shadow-black/20",
    danger: "bg-gradient-to-b from-red-500 to-red-700 text-white border-t border-red-400 shadow-red-900/50",
    ghost: "bg-transparent text-emerald-200 hover:text-white hover:bg-white/5 shadow-none",
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`} 
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon ? (
        <Icon className="w-5 h-5 mr-2" />
      ) : null}
      {children}
    </button>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, error, rightElement, className = '', ...props }) => {
  return (
    <div className="w-full group">
      <label className="block text-xs font-bold text-emerald-300 mb-2 uppercase tracking-wider ml-1">
        {label}
      </label>
      <div className="relative rounded-xl shadow-inner bg-black/20 border border-emerald-500/20 transition-all focus-within:border-emerald-400 focus-within:bg-black/30 focus-within:shadow-[0_0_15px_rgba(52,211,153,0.3)]">
        <input
          className={`block w-full bg-transparent text-white pl-4 pr-12 py-3 rounded-xl focus:outline-none placeholder-emerald-700 font-medium sm:text-base ${error ? 'border-red-400' : ''} ${className}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none text-emerald-400 font-bold">
             {rightElement}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
};

// Glassmorphic Card
export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-emerald-900/40 backdrop-blur-xl rounded-3xl shadow-2xl border border-emerald-500/20 ${className}`}>
    {children}
  </div>
);