export function safeParseJSON(text: string) {
  try {
    return JSON.parse(text);
  } catch (err) {
    console.log("Invalid JSON, retrying...");
    return null;
  }
}  