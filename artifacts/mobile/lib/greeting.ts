export function getGreeting(name?: string): { ar: string; en: string } {
  const h = new Date().getHours();
  const who = name ? `, ${name}` : "";
  const whoAr = name ? ` يا ${name}` : "";
  if (h < 12) {
    return { ar: `صباح الخير${whoAr}`, en: `Good morning${who}` };
  }
  if (h < 17) {
    return { ar: `مساء النور${whoAr}`, en: `Good afternoon${who}` };
  }
  if (h < 21) {
    return { ar: `مساء الخير${whoAr}`, en: `Good evening${who}` };
  }
  return { ar: `تصبح على خير${whoAr}`, en: `Sweet dreams${who}` };
}
