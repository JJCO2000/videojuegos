import "./automator-codemirror";

export {
  forbiddenConstantPatterns
} from "./lexer";

export {
  blockifyTextAutomator,
  hasCompilationErrors,
  validateLine
} from "./compiler";

export * from "./automator-backend";
export * from "../../../politicas/core/automator/automator-points.js";
