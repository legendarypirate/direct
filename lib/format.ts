export const mnt = (n: number) => Math.round(n).toLocaleString('en-US') + '₮';
export const short = (n: number) =>
  n >= 1e9 ? (n / 1e9).toFixed(1) + ' тэрбум₮' : n >= 1e6 ? (n / 1e6).toFixed(1) + ' сая₮' : Math.round(n).toLocaleString('en-US') + '₮';
