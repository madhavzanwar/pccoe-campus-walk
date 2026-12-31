// Tells the player in one plain sentence when the game cannot load, with a button to try again. A normal script without imports:
// it must work when Three.js cannot be reached and no module runs. game.js calls startFailed(error) when the start breaks.
{
  const play = document.getElementById('play'),
    slow = document.getElementById('slow'),
    NET = 'The game files could not be loaded. Check your internet connection. Some school and office networks block cdn.jsdelivr.net, which this game needs.',
    WAIT = 'Loading takes longer than usual. The connection may be slow. You can wait, or load the page again.';
  let over = false;
  const tell = (text) => {
    slow.textContent = text;
    slow.hidden = false;
  };
  const stop = (text) => {
    if (over || window.__early) return;
    over = true;
    tell(text);
    play.textContent = 'Try again';
    play.disabled = false;
    // before all other listeners of this button
    window.addEventListener(
      'click',
      (e) => {
        if (e.target !== play || play.textContent !== 'Try again') return; // it can still start by itself after a long wait
        e.stopImmediatePropagation();
        location.reload();
      },
      true,
    );
  };
  const canDraw = () => {
    try {
      return !!document.createElement('canvas').getContext('webgl2');
    } catch {
      return false;
    }
  };
  window.startFailed = (e) => {
    // a picture that does not load gives an Event, a missing file an Error with its number, a cut off file a JSON error
    if (!canDraw())
      stop('This browser cannot show 3D pictures. Turn on graphics acceleration in the browser settings, or try the newest Chrome, Edge, Firefox or Safari.');
    else if (e instanceof Event || /fetch|network|load failed|JSON|\.bin \d/i.test(String(e))) stop(NET);
    else stop('The game could not start. Load the page again. If it still fails, try Chrome on a laptop.');
  };
  if (HTMLScriptElement.supports && !HTMLScriptElement.supports('importmap')) stop('This browser is too old for the game. Update it, or try the newest Chrome, Edge, Firefox or Safari.');
  // a module script reports an error here when it, or anything that it imports, cannot be loaded
  window.addEventListener(
    'error',
    (e) => {
      if (e.target.type === 'module') stop(NET);
      else if (e.error instanceof SyntaxError) stop('Two game files do not fit together. Load the page again to get the newest ones.');
    },
    true,
  );
  // street.js waits for around.json before any code of game.js runs, so the catch in game.js does not see that it failed
  const first = play.textContent;
  window.addEventListener('unhandledrejection', (e) => {
    if (play.textContent === first) startFailed(e.reason);
  });
  // A file of the first step that is missing. Not every browser reports an error for a module that waits for it.
  const missing = () => performance.getEntriesByType('resource').some((e) => e.name.startsWith(location.origin) && /\.(js|json)$/.test(e.name) && e.responseStatus >= 400);
  // Counts seconds in which the page could work but nothing moved on. A busy or hidden page does not count.
  let was = '',
    still = 0;
  const watch = setInterval(() => {
    const now = play.textContent;
    if (window.__early) {
      if (over || slow.textContent === WAIT) slow.hidden = true;
      return clearInterval(watch);
    }
    if (over || document.hidden) return;
    still = now === was ? still + 1 : 0;
    was = now;
    if (still > 3 && now === first && missing()) stop(NET);
    else if (still === 40) tell(WAIT);
    else if (still === 150) stop(NET);
    else if (!still && slow.textContent === WAIT) slow.hidden = true;
  }, 1000);
}
