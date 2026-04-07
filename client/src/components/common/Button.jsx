function Button({ children, onClick, type = 'button', variant = 'primary' }) {
  const variants = {
    primary:
      'bg-foreground text-background hover:bg-muted-foreground',
    secondary:
      'bg-muted text-foreground hover:bg-border',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-medium transition-colors ${variants[variant] || variants.primary}`}
    >
      {children}
    </button>
  );
}

export default Button;
