// Stänger webbläsaren och servern utan att vänta i onödan: browser.close() hänger ~45 s på den här datorn.
// Playwright avslutar sin egen webbläsarprocess när node avslutas, så inget blir kvar.
export async function stang(br, srv, kod = 0) {
  await Promise.race([br.close().catch(() => {}), new Promise((ok) => setTimeout(ok, 1200))]);
  srv?.close(); process.exit(kod);
}
