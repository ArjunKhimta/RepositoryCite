import { Fragment } from "react";
import useReveal from "../hooks/useReveal.js";

function lineClassName(index, revealed) {
  const classes = ["reveal-line"];
  if (index > 0) {
    classes.push("is-second");
  }
  if (revealed) {
    classes.push("is-revealed");
  }
  return classes.join(" ");
}

export default function RevealHeading({ as: Heading = "h2", id, className, lines }) {
  const { ref, revealed } = useReveal();

  return (
    <Heading ref={ref} id={id} className={className}>
      {lines.map((line, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="reveal-mask">
            <span className={lineClassName(index, revealed)}>{line}</span>
          </span>
        </Fragment>
      ))}
    </Heading>
  );
}
