import useMagnetic from "../hooks/useMagnetic.js";

export default function MagneticZone({ className = "", children }) {
  const handlers = useMagnetic();

  return (
    <span className={`magnetic-zone ${className}`.trim()} {...handlers}>
      {children}
    </span>
  );
}
