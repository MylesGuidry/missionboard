export default function SpaceButton({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="space-button disabled:opacity-50"
    >
      <span className="backdrop"></span>
      <span className="galaxy"></span>
      <span className="text">{children}</span>
    </button>
  );
}
