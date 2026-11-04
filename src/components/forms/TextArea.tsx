import type { TextareaHTMLAttributes } from "react";

import styles from "./style.module.css";

type TextAreaProps = Readonly<
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    invalid?: boolean;
  }
>;

export function TextArea({
  invalid,
  className,
  "aria-invalid": ariaInvalid,
  ...props
}: TextAreaProps) {
  return (
    <textarea
      {...props}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      className={[
        styles.textarea,
        invalid ? styles.textareaInvalid : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
