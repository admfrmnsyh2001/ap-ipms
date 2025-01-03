interface Term {
  name: string;
  label?: string;
}

export function detectLabel(term: Term): string {
  if (term.label) {
    return term.label;
  }

  const tokens = term.name.split(/[_.\s]+/);
  return tokens.map((token) => token[0].toUpperCase() + token.slice(1)).join(' ');
}
