import logo from "../assets/logo.svg";

export default function DevMindLogo({
  size = 44,
  className = "",
  style = {},
}) {
  return (
    <img
      src={logo}
      alt="DevMind"
      width={size}
      height={size}
      className={className}
      style={{
        display: "block",
        objectFit: "contain",
        userSelect: "none",
        borderRadius: 20,
        // background: "#e5bcbc",
        padding: 7,
        ...style,
      }}
      draggable={false}
    />
  );
}
//simple logo with no background
    //   style={{
    //     display: "block",
    //     objectFit: "contain",
    //     userSelect: "none",
    //     ...style,
    //   }}
 