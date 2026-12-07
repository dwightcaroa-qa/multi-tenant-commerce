/** Category names are stored as one uppercase standard so every store looks consistent. */
export const categoryLabel = (raw: string) => raw.trim().replace(/\s+/g, ' ').toLocaleUpperCase('es-CL');
