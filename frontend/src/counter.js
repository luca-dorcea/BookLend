const plural = new Intl.PluralRules("ro");

function countWord(n, one, many) {
  const type = plural.select(n);
  if (type === "one") return one;
  if (type === "few") return many;
  return `de ${many}`;
}

export function counterText(books) {
  const total = books.length;
  const lent = books.filter((b) => !b.returned).length;
  const totalText = `${total} ${countWord(total, "carte", "cărți")}`;
  const lentText = `${lent} ${countWord(lent, "împrumutată", "împrumutate")}`;
  return `${totalText}, dintre care ${lentText}`;
}
