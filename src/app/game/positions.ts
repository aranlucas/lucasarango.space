import { column, row, HEIGHT, WIDTH } from "./hunt";

export const xOf = (tile: number) => column(tile) - (WIDTH - 1) / 2;

export const zOf = (tile: number) => row(tile) - (HEIGHT - 1) / 2;

export const yaw = 0.34;

export const pitch = 0.675;
