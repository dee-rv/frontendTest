export const data = Array.from({ length: 10000 }, () => ({
  id: crypto.randomUUID(),
  value: Math.random().toString(36).substring(2, 15)
}));
