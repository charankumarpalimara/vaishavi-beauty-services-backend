import config from "../config/env.config.js";

type LogLevel = "debug" | "info" | "warn" | "error" | "http";

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  http: 2,
  warn: 3,
  error: 4,
};

const COLORS = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
};

class Logger {
  private currentLevel: LogLevel;

  constructor() {
    this.currentLevel = config.LOG_LEVEL || "info";
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[this.currentLevel];
  }

  private formatMessage(level: LogLevel, message: string, meta?: unknown): string {
    const timestamp = new Date().toISOString();
    const color = {
      debug: COLORS.dim,
      http: COLORS.magenta,
      info: COLORS.green,
      warn: COLORS.yellow,
      error: COLORS.red,
    }[level];

    const prefix = `${COLORS.dim}[${timestamp}]${COLORS.reset} ${color}[${level.toUpperCase()}]${COLORS.reset}: ${message}`;

    if (meta !== undefined) {
      if (meta instanceof Error) {
        return `${prefix}\n${meta.stack || meta.message}`;
      }
      if (typeof meta === "object") {
        return `${prefix} ${JSON.stringify(meta, null, config.isDevelopment ? 2 : 0)}`;
      }
      return `${prefix} ${meta}`;
    }

    return prefix;
  }

  public debug(message: string, meta?: unknown): void {
    if (this.shouldLog("debug")) {
      console.debug(this.formatMessage("debug", message, meta));
    }
  }

  public http(message: string, meta?: unknown): void {
    if (this.shouldLog("http")) {
      console.log(this.formatMessage("http", message, meta));
    }
  }

  public info(message: string, meta?: unknown): void {
    if (this.shouldLog("info")) {
      console.info(this.formatMessage("info", message, meta));
    }
  }

  public warn(message: string, meta?: unknown): void {
    if (this.shouldLog("warn")) {
      console.warn(this.formatMessage("warn", message, meta));
    }
  }

  public error(message: string, meta?: unknown): void {
    if (this.shouldLog("error")) {
      console.error(this.formatMessage("error", message, meta));
    }
  }
}

export const logger = new Logger();
export default logger;
