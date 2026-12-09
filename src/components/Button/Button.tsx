import { Button as BaseButton } from "@base-ui/react/button";
import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Props = ComponentProps<typeof BaseButton> & {
  variant?: "default" | "accent";
};

export const Button = ({ variant = "default", className, ...props }: Props) => (
  <BaseButton {...props} className={`${styles.button} ${styles[variant]} ${className ?? ""}`} />
);
