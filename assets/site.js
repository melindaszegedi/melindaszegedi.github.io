(function(){
  // pixel-art science figures, drawn from character maps
  var PAL = { o:'var(--pix-line)', b:'#89CFF0', B:'#4fa9d8', w:'#ffffff', p:'#ff9ec7', P:'#f06aa8', c:'#ffe1ef', m:'#8fe3bd', g:'#c5cfd9', y:'#ffd76a', k:'#24292f' };
  var ART = {
    microscope: [
      "......oo........",
      "......obo.......",
      ".......obo......",
      ".......obbo.....",
      "......oobbbo....",
      "......obBbbo....",
      ".......obbo.oo..",
      "........oo.obbo.",
      "..oooooooooobbo.",
      "..owwppwwwwobbo.",
      "..oooooooooobbo.",
      "...........obbo.",
      "......oooooobbo.",
      "....obbbbbbbbbbo",
      "....oBBBBBBBBBBo",
      "....oooooooooooo"
    ],
    flask: [
      "....oooooo....",
      ".....owwo.....",
      ".....ow.o.....",
      ".....o..o.....",
      "....o..y.o....",
      "....o....o....",
      "...o...y..o...",
      "...oppppppo...",
      "..oppwpppppo..",
      "..opppppyppo..",
      ".oppppppppppo.",
      ".opyppppwpppo.",
      "oPPPPPPPPPPPPo",
      "oooooooooooooo"
    ],
    dna: [
      "bb.....pp",
      ".bb...pp.",
      "..bgggp..",
      "...bpp...",
      "...ppb...",
      "..pgggb..",
      ".pp...bb.",
      "pp.....bb",
      "pp.....bb",
      ".pp...bb.",
      "..pgggb..",
      "...pbb...",
      "...bbp...",
      "..bgggp..",
      ".bb...pp.",
      "bb.....pp"
    ],
    trophy: [
      "..oooooooooo..",
      "oooyywyyyyyooo",
      "o.oyywyyyyyo.o",
      "o.oyywyyyyyo.o",
      ".ooyyyyyyyyoo.",
      "...oyyyyyyo...",
      "....oyyyyo....",
      ".....oyyo.....",
      "......oo......",
      "......oo......",
      ".....oyyo.....",
      "...oooooooo...",
      "...obbbbbbo...",
      "...oooooooo..."
    ],
    cell: [
      "....oooooo....",
      "..ooccccccoo..",
      ".occcccccbbbo.",
      ".occccccbbBbo.",
      "occcccccbbbbco",
      "occkcccckcbcco",
      "occkcccckcccco",
      "opccccccccccpo",
      "occckcccckccco",
      "occcckkkkcccco",
      ".occcccccccco.",
      ".occcccccccco.",
      "..ooccccccoo..",
      "....oooooo...."
    ]
  };
  document.querySelectorAll('.pix[data-art]').forEach(function(el){
    var map = ART[el.dataset.art]; if (!map) return;
    var px = +el.dataset.size || 4, h = map.length, w = map[0].length, r = '';
    map.forEach(function(row, y){
      for (var x = 0; x < w; x++){
        var c = row[x]; if (!c || c === '.') continue;
        r += '<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" style="fill:'+PAL[c]+'"/>';
      }
    });
    el.innerHTML = '<svg width="'+(w*px)+'" height="'+(h*px)+'" viewBox="0 0 '+w+' '+h+'">'+r+'</svg>';
  });

  // dark-mode toggle
  var root = document.documentElement, btn = document.getElementById('theme');
  function label(){ btn.setAttribute('aria-label', root.getAttribute('data-theme') === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'); }
  label();
  btn.addEventListener('click', function(){
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
    label();
  });
})();
