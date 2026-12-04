import { mockApi } from "./mock";
import type { SafeMateApi } from "./types";

// Swap `mockApi` for `httpApi` (from `./http`) to connect to the Spring Boot REST API.
export const api: SafeMateApi = mockApi;

export * from "./types";
