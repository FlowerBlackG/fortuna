// SPDX-License-Identifier: MulanPSL-2.0

export interface BuildInfo {
  tag: string;
  code?: number;
  buildTime?: string;
}

export interface ServerInfo extends BuildInfo {
  environment?: "development" | "staging" | "production";
}

export default class Version {
  static code = 3;
  static tag = "1.0.2";

  /** in iso8601 format */
  static buildTime = "2026-12-28T01:14:39+08:00";

  private constructor() {}
}
