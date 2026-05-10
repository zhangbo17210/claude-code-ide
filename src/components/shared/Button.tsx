import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

const variants = {
  primary: {
    backgroundColor: 'var(--accent-primary)',
    color: '#fff',
    border: 'none',
  },
  secondary: {
    backgroundColor: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-secondary)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
  },
  danger: {
    backgroundColor: 'var(--accent-red)',
    color: '#fff',
    border: 'none',
  },
};

const sizes = {
  sm: { padding: '4px 8px', fontSize: '11px' },
  md: { padding: '6px 12px', fontSize: '12px' },
};

export function Button({
  variant = 'secondary',
  size = 'md',
  children,
  style,
  ...props
}: ButtonProps) {
  return (
    <button
      style={{
        ...variants[variant],
        ...sizes[size],
        borderRadius: '4px',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        fontFamily: 'var(--font-ui)',
        transition: 'all var(--transition-fast)',
        ...style,
      }}
      onMouseEnter={(e) => {
        if (variant === 'ghost') {
          e.currentTarget.style.backgroundColor = 'var(--bg-hover)';
          e.currentTarget.style.color = 'var(--text-primary)';
        } else {
          e.currentTarget.style.opacity = '0.9';
        }
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (variant === 'ghost') {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.color = 'var(--text-secondary)';
        } else {
          e.currentTarget.style.opacity = '1';
        }
        props.onMouseLeave?.(e);
      }}
      {...props}
    >
      {children}
    </button>
  );
}
