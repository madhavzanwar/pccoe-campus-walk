(async () => {
  // Run in tools/shot.mjs as a single "only" view with --fast --with jobs,tasks,football,coins.
  const G = __g,
    me = G.me,
    { rise, land } = await import('/land.js'),
    { bag } = await import('/fun/talk.js');
  const tick = (n = 1) => {
    while (n--) G.tick();
  };
  const key = (code, down) =>
    G.ctx.cv.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
  const space = () => {
    key('Space', true);
    key('Space', false);
  };
  const check = (ok, msg) => {
    if (!ok) throw Error(msg);
  };
  const { Clock } = G.ctx.THREE;
  const delta = Clock.prototype.getDelta,
    render = G.R.render,
    moon = bag.got.jump;
  G.R.setAnimationLoop(null);
  G.R.render = () => {};
  Clock.prototype.getDelta = () => 0.05;
  document.querySelector('dialog[open]')?.close();
  try {
    G.leave();
    G.mode('walk');
    G.setView(false);
    const p = G.spots.find((s) => s.label === 'Penalty shootout');
    Object.assign(me, { x: p.x, y: p.y, v: 0 });
    G.startMatch(p);
    const penalty = p.mod.test.pen;
    // The first visit imports the shootout. The game loop is stopped here.
    for (let i = 0; i < 500 && !penalty(); i++) await new Promise((resolve) => setTimeout(resolve, 10));
    check(penalty()?.ph === 'aim', 'shootout did not start');
    key('Space', true);
    tick(3);
    check(penalty().ph === 'aim' && G.jumpHeight === 0, 'jumped or kicked while charging');
    key('Space', false);
    check(penalty().ph === 'run', 'releasing Space should start the run-up');
    for (let i = 0; i < 30 && penalty().ph === 'run'; i++) {
      tick();
      check(G.jumpHeight === 0, 'jumped during the run-up');
    }
    check(penalty().ph === 'fly', 'the kick should put the ball in flight');
    tick(3);
    check(G.jumpHeight === 0, 'jumped while shooting');
    G.endMatch();
    tick(2);
    check(G.jumpHeight === 0 && me.x === p.x && me.y === p.y, 'queued a jump after shooting');

    const edge = (i, along) => {
      const a = G.ctx.FIELD[i],
        b = G.ctx.FIELD[(i + 1) % 4],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const u = (b[0] - a[0]) / L,
        v = (b[1] - a[1]) / L;
      const place = (d, dir) => {
        Object.assign(me, {
          x: a[0] + along * u + v * d,
          y: a[1] + along * v - u * d,
          yaw: Math.atan2(-v * dir, -u * dir),
          v: 0,
        });
        tick(3);
      };
      const depth = () => (me.x - a[0]) * v - (me.y - a[1]) * u;
      return { place, depth };
    };
    // 30 m along the southeast wall, facing out from the grass.
    const { place, depth } = edge(1, 30);
    const height = () => rise(me.x, me.y) + G.ctx.hero.g.position.y - land(me.x, me.y);
    bag.got.jump = false;
    place(-0.38, 1);
    G.setView(true);
    space();
    check(G.climbing, 'facing a reachable seat should mantle');
    tick(4);
    check(G.climbing && depth() < 0, 'moved before the cap was clear');
    space(); // cannot restart while climbing
    tick(4);
    check(G.climbing && G.ctx.hero.a[0].R?.w > 0, 'hands did not reach for the seat');
    // The player we see is the dressed Person, not the plain actor hidden by heroSwap.
    const dressed = G.ui?.hero;
    check(dressed?.sync && dressed.person, 'dressed avatar not initialized');
    dressed.sync();
    const actual = dressed.person.a,
      plain = G.ctx.hero.a[0];
    check(
      dressed.person.g.visible &&
        actual.R === plain.R &&
        actual.L === plain.L &&
        actual.LF === plain.LF &&
        actual.RF === plain.RF &&
        actual.t === plain.t &&
        actual.lean === plain.lean &&
        actual.crouch === plain.crouch,
      'visible avatar ignored the mantle pose',
    );
    const gripError = () => ['R', 'L'].map((s) => actual.joint(s + ' Hand').distanceTo(actual[s].p));
    console.log('Mantle hand position error (metres)', gripError());
    check(
      gripError().every((d) => d < 0.12),
      'hands cannot reach seat',
    );
    const look = { ...G.ctx.look };
    try {
      dressed.set({ ...look, k: 6 });
      check(
        gripError().every((d) => d < 0.14),
        'female avatar hands cannot reach seat',
      );
      check(Math.abs(dressed.person.ground.value - rise(me.x, me.y)) < 1e-8, 'bag not grounded at avatar root');
    } finally {
      dressed.set(look);
    }
    tick(2);
    dressed.sync();
    check(actual.LF?.w > 0.9 && actual.RF?.w > 0.9, 'feet missing from dressed pose');
    tick(12);
    G.setView(false);
    check(
      !G.climbing && G.jumpHeight === 0 && Math.abs(height() - 1.3) < 0.001 && depth() > 0.05 && depth() < 0.79,
      'missed the seat',
    );
    key('KeyW', true);
    tick(5);
    key('KeyW', false);
    check(G.jumpHeight > 0, 'stepping off should fall');
    tick(14);
    check(G.jumpHeight === 0 && G.ctx.hero.g.position.y === 0, 'did not land on road');
    place(1.15, -1);
    space();
    check(!G.climbing, 'free climb should not scale the tall road face');
    tick(20);
    check(depth() >= 0.83 - 1e-6, 'climbed the tall road face with a free jump');

    // A new obstruction after the climb begins must still stop the player.
    place(-0.38, 1);
    space();
    check(G.climbing, 'could not begin obstruction test');
    const a = G.ctx.FIELD[1],
      b = G.ctx.FIELD[2],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = (b[0] - a[0]) / L,
      v = (b[1] - a[1]) / L;
    const barrier = [29, 31].map((s) => [a[0] + s * u + 0.25 * v, a[1] + s * v - 0.25 * u]);
    G.ctx.solids.push(barrier);
    try {
      tick(26);
      check(!G.climbing && depth() <= -0.2 + 1e-5, 'climbed through a new barrier');
    } finally {
      G.ctx.solids.splice(G.ctx.solids.indexOf(barrier), 1);
    }
    tick(12);
    check(G.jumpHeight === 0, 'obstructed climb did not land');

    // Exercise the same handler the phone button uses.
    place(-0.38, 1);
    document.querySelector('#thumb button[aria-label="Jump"]').click();
    check(G.climbing, 'Jump button should start the same climb');
    tick(22);
    check(!G.climbing && depth() > 0.05 && depth() < 0.79, 'Jump button did not land on the seat');

    // The Polytechnic side has a rail. Even a Moon jump must stay on the grass side.
    bag.got.jump = true;
    const rail = edge(3, 35);
    rail.place(-0.38, 1);
    space();
    check(!G.climbing, 'rail must not be climbable');
    tick(12);
    check(G.jumpHeight > 1 && rail.depth() <= -0.2 + 1e-6, 'jumped through the rail');
    tick(30);
    check(rail.depth() <= -0.2 + 1e-6, 'landed beyond the rail');
    return 'Penalty aim, shot and exit, animated mantle, seat landing, drop, tall face and rail passed';
  } finally {
    Clock.prototype.getDelta = delta;
    G.R.render = render;
    bag.got.jump = moon;
  }
})();
