// lib/wordService.ts
const API_URL = 'https://random-word-api.herokuapp.com/word';

export async function fetchStageWords(count: number): Promise<string[]> {
  try {
    const res = await fetch(`${API_URL}?number=${count}&length=3`);
    const data = await res.json();

    if (!Array.isArray(data)) return [];
    return data;
  } catch (error) {
    console.warn("API Error, using fallback.");
    return generateFallbackWords(count);
  }
}

function generateFallbackWords(count: number): string[] {
  const FALLBACKS = ['CODE', 'TEST', 'JAVA', 'NODE', 'RUBY', 'PERL', 'RUST', 'UNIX', 'LINUX', 'BYTE', 'INTERFACE', 'TYPE', 'GENERICS', 'UNION', 'INFERENCE', 'TUPLE', 'UNKNOWN', 'NEVER', 'VOID', 'ENUM', 'NAMESPACE', 'DECORATOR', 'MODULE', 'ABSTRACT', 'PROTECTED', 'PRIVATE', 'READONLY', 'PARTIAL', 'PICK', 'OMIT', 'RECORD', 'PROMISE', 'ASYNC', 'AWAIT'];
  // Simple repeater for fallback
  return Array(count).fill(null).map(() => FALLBACKS[Math.floor(Math.random() * FALLBACKS.length)]);
}