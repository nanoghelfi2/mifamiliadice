import { z } from 'zod';

export const USERNAME_MIN_LENGTH = 2;
export const USERNAME_MAX_LENGTH = 30;

export const usernameSchema = z
    .string()
    .trim()
    .min(USERNAME_MIN_LENGTH, `El nombre debe tener al menos ${USERNAME_MIN_LENGTH} caracteres.`)
    .max(USERNAME_MAX_LENGTH, `El nombre no puede superar los ${USERNAME_MAX_LENGTH} caracteres.`);
