/* Original botanical illustrations for Petal Post. */
(() => {
  const species = [
    [5, 2, '#c78bb5', '#f0cbd8', '#853f68'], [5, 1, '#ee8069', '#ffb59a', '#a54c51'],
    [15, 4, '#cd6246', '#edb16e', '#8e473e'], [7, 2, '#e5acb3', '#fae1d4', '#493948'],
    [11, 4, '#dc7e8a', '#f8c4ba', '#a65267'], [12, 3, '#cf6752', '#f89175', '#a95c36'],
    [10, 5, '#e8a47b', '#ffe2b4', '#b27d43'], [20, 2, '#e9ae40', '#ffe492', '#6e4a32'],
    [6, 1, '#e4b0ae', '#fae7d4', '#9d6747'], [16, 1, '#ebdfc8', '#fff9e9', '#d49e38'],
    [9, 4, '#d689a0', '#f6c3cc', '#ac5f7d'], [7, 4, '#ba626b', '#e6a0a3', '#8e4956']
  ];

  function randomSequence(seed) {
    let state = (Number(seed) || 1) >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function leaf(ctx, x, y, angle, length, width, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-width, -length * .32, -width * .5, -length * .78, 0, -length);
    ctx.bezierCurveTo(width * .9, -length * .65, width, -length * .25, 0, 0);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(width * .09, -length * .44, 0, -length * .91);
    ctx.strokeStyle = 'rgba(246,238,201,.48)';
    ctx.lineWidth = .8;
    ctx.stroke();
    ctx.restore();
  }

  function flower(ctx, index, x, y, radius, rand) {
    const [count, layers, shade, light, heart] = species[index] || species[0];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rand() * Math.PI);
    ctx.scale(1, .85 + rand() * .13);
    for (let ring = 0; ring < layers; ring++) {
      const size = radius * (1 - ring * .65 / layers);
      const petals = Math.max(4, count - ring);
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((i + ring * .43 + rand() * .12) * Math.PI * 2 / petals);
        const h = size * (.91 + rand() * .15);
        const w = h * Math.min(.8, 3.9 / petals);
        const fill = ctx.createLinearGradient(0, 0, w * .4, -h);
        fill.addColorStop(0, heart);
        fill.addColorStop(.45, shade);
        fill.addColorStop(1, light);
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-w * .43, -h * .2, -w * 1.25, -h * .85, -w * .36, -h);
        ctx.quadraticCurveTo(-w * .12, -h * 1.03, 0, -h * .96);
        ctx.bezierCurveTo(w * 1.05, -h * 1.14, w * .76, -h * .4, 0, 0);
        ctx.fill();
        ctx.strokeStyle = 'rgba(96,57,50,.19)';
        ctx.lineWidth = .56;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -h * .16);
        ctx.quadraticCurveTo(w * .21, -h * .5, -w * .05, -h * .83);
        ctx.stroke();
        ctx.restore();
      }
    }
    const center = radius * (index === 7 ? .27 : .13);
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(0, 0, center, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4;
      const r = Math.sqrt(i / 26) * center;
      ctx.fillStyle = i % 3 ? '#e5ba74' : '#875e42';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, radius * .018, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  window.drawBouquet = function drawBouquet(canvas, flowers, seed = 1, greenery = 0, mono = false) {
    const ctx = canvas.getContext('2d');
    const rand = randomSequence(seed);
    const scale = Math.min(canvas.width / 400, canvas.height / 400);
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.translate((canvas.width - 400 * scale) / 2, (canvas.height - 400 * scale) / 2);
    ctx.scale(scale, scale);
    ctx.filter = mono ? 'grayscale(1)' : 'none';
    const foliage = Number(greenery) || 0;
    const greens = [['#788c68', '#536e56'], ['#819b86', '#516e62'], ['#a3a46c', '#727e51']][Math.abs(foliage) % 3];
    const stems = flowers.map((type, i) => {
      const angle = i * 2.39996 + Number(seed || 0) * .2;
      const spread = Math.sqrt((i + .3) / Math.max(1, flowers.length));
      return { type, x: 200 + Math.cos(angle) * spread * 126, y: 147 + Math.sin(angle) * spread * 89,
        size: 36 + rand() * 11, end: 185 + rand() * 34 };
    }).sort((a, b) => a.y - b.y);
    if (flowers.length) {
      for (let branch = 0; branch < 10; branch++) {
        const a = (branch - 4.5) * .24;
        const length = 167 + rand() * 80;
        ctx.save();
        ctx.translate(200, 305);
        ctx.rotate(a);
        ctx.strokeStyle = greens[1];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -length);
        ctx.stroke();
        for (let n = 1; n < 9; n++) {
          const y = -length * n / 9;
          const h = 40 - n * 2;
          leaf(ctx, 0, y, -.67, h, 6 + foliage % 4, greens[n % 2]);
          leaf(ctx, 0, y - 7, .65, h, 7, greens[(n + 1) % 2]);
        }
        ctx.restore();
      }
    }
    stems.forEach(({x, y, end}) => {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo((x + 198) / 2, 251, 200, 304);
      ctx.lineTo(end, 366 + rand() * 12);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = greens[1];
      ctx.stroke();
      leaf(ctx, x * .47 + 106, y * .47 + 161, x < 200 ? -.75 : .75, 56, 11, greens[0]);
    });
    stems.forEach(({ type, x, y, size }) => flower(ctx, type, x, y, size, rand));
    if (stems.length) {
      ctx.strokeStyle = '#bb8464';
      ctx.lineWidth = 3.4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(194, 303 + i * 2);
        ctx.lineTo(206, 306 + i * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
})();
