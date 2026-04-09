export function generateTitle(content: string): string {
  return content.length > 50 ? content.slice(0, 50) + '…' : content;
}
