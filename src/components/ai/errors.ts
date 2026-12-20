/** Ошибки из маршрутов приходят как JSON { error }; показываем человеческий текст. */
export function errorText(error: Error): string {
  try {
    const parsed = JSON.parse(error.message) as { error?: string };
    if (parsed.error) return parsed.error;
  } catch {}
  if (/fetch|network/i.test(error.message)) return "Нет связи с сервером. Проверь интернет и попробуй ещё раз.";
  return error.message && error.message.length < 160 ? error.message : "Что-то пошло не так. Попробуй ещё раз через минуту.";
}
