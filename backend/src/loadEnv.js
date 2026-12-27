// Imported first in index.js, so settings exist before any other file reads them
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)), quiet: true });
