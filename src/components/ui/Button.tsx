import React from 'react';
import { Link } from 'react-router-dom';

export type ButtonTone = 'forest' | 'terracotta';
export type ButtonVariant = 'primary' | 'secondary' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * 'forest' = Primary Brand Color (#1A3A2A -> hover #2C5E43)
   * 'terracotta' = Accent & Book Conversion Color (#A45630 -> hover #8A4422)
   */
  tone?: ButtonTone;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** When provided, renders as a real React Router <Link> (<a>) so native hover URL preview & Open in New Tab work. */
  to?: string;
  /** When provided, renders as an external <a> anchor. */
  href?: string;
  target?: React.HTMLAttributeAnchorTarget;
  rel?: string;
}

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs min-h-[38px]',
  md: 'px-5 py-2.5 text-sm min-h-[44px]',
  lg: 'px-6 py-3.5 text-base min-h-[50px]',
};

const VARIANT_STYLES: Record<ButtonTone, Record<ButtonVariant, string>> = {
  forest: {
    primary:
      'bg-forest text-paper border border-forest hover:bg-forest-hover hover:border-forest-hover hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(26,58,42,0.42)] active:translate-y-0 active:scale-[0.985] active:bg-[#132B1F] active:shadow-none focus-visible:ring-forest',
    secondary:
      'bg-sand text-forest border border-ochre/45 hover:bg-[#ECE4D4] hover:border-forest/45 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-6px_rgba(26,58,42,0.18)] active:translate-y-0 active:scale-[0.985] active:bg-[#E2D8C4] focus-visible:ring-forest',
    outline:
      'bg-transparent text-forest border border-forest/75 hover:bg-forest hover:text-paper hover:border-forest hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(26,58,42,0.3)] active:translate-y-0 active:scale-[0.985] active:bg-[#132B1F] focus-visible:ring-forest',
  },
  terracotta: {
    primary:
      'bg-terracotta text-white border border-terracotta hover:bg-terracotta-hover hover:border-terracotta-hover hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(164,86,48,0.45)] active:translate-y-0 active:scale-[0.985] active:bg-terracotta-active active:shadow-none focus-visible:ring-terracotta',
    secondary:
      'bg-sand text-terracotta border border-ochre/55 hover:bg-[#ECE4D4] hover:border-terracotta/60 hover:-translate-y-0.5 hover:shadow-[0_6px_16px_-6px_rgba(164,86,48,0.2)] active:translate-y-0 active:scale-[0.985] active:bg-[#E2D8C4] focus-visible:ring-terracotta',
    outline:
      'bg-transparent text-terracotta border border-terracotta/80 hover:bg-terracotta hover:text-white hover:border-terracotta hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(164,86,48,0.32)] active:translate-y-0 active:scale-[0.985] active:bg-terracotta-active focus-visible:ring-terracotta',
  },
};

export const Button: React.FC<ButtonProps> = ({
  tone = 'forest',
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  className = '',
  children,
  disabled,
  type = 'button',
  to,
  href,
  target,
  rel,
  onClick,
  ...props
}) => {
  const baseClasses = `group inline-flex items-center justify-center gap-2 font-sans font-semibold rounded-md whitespace-nowrap shrink-0 transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-paper cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none ${SIZE_STYLES[size]} ${VARIANT_STYLES[tone][variant]} ${className}`;

  const content = (
    <>
      {leftIcon && (
        <span className="shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-0.5">
          {leftIcon}
        </span>
      )}
      <span>{children}</span>
      {rightIcon && (
        <span className="shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
          {rightIcon}
        </span>
      )}
    </>
  );

  if (to && !disabled) {
    return (
      <Link
        to={to}
        target={target}
        rel={target === '_blank' ? rel ?? 'noopener noreferrer' : rel}
        onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        className={baseClasses}
      >
        {content}
      </Link>
    );
  }

  if (href && !disabled) {
    return (
      <a
        href={href}
        target={target}
        rel={target === '_blank' ? rel ?? 'noopener noreferrer' : rel}
        onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}
        className={baseClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={baseClasses}
      {...props}
    >
      {content}
    </button>
  );
};
