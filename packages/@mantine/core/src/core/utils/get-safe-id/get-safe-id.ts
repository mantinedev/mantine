export function getSafeId(uid: string, errorMessage: string) {
  return (value: string) => {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(errorMessage);
    }

    if (/[\t\n\f\r ]/.test(value)) {
      return `${uid}_${value.replace(/[\t\n\f\r %]/g, encodeURIComponent)}`;
    }

    return `${uid}-${value}`;
  };
}
