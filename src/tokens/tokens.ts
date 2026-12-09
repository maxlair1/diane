import tokens from "./tokens.json";

type Tree = { [key: string]: string | Tree };

const flatten = (tree: Tree, prefix = ""): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string" ? [[`--${prefix}${key}`, value]] : flatten(value, `${prefix}${key}-`),
  );

export const applyTokens = () =>
  flatten(tokens).forEach(([name, value]) => document.documentElement.style.setProperty(name, value));
