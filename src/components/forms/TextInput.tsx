import type { InputHTMLAttributes } from "react";

import styles from "./style.module.css";

type TextInputProps = Readonly<
  InputHTMLAttributes<HTMLInputElement> & {
    invalid?: boolean;
  }
>;

export function TextInput({
  invalid,
  className,
  "aria-invalid": ariaInvalid,
  ...props
}: TextInputProps) {
  return (
    <input
      {...props}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      className={[
        styles.input,
        invalid ? styles.inputInvalid : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
