export function BrandLogo({
  className,
  alt = "NBC — Services financiers",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src="/nbc-logo.png"
      alt={alt}
      className={`nbc-brand-logo ${className ?? "h-24 w-24 object-contain"}`}
      draggable={false}
    />
  );
}