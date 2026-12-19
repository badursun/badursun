import { page, escape, fit, width, wrap } from './type.mjs';
import { icon, sketch } from './art.mjs';

export function render(profile, galleries, write) {
  const { intro, sections, footer, theme } = profile;
  const { ink, accent, panel, paper, body, handwriting: hand } = theme;
  if (!['caveat', 'nothing-you-could-do'].includes(hand)) throw new Error('Unknown handwriting');
  for (const color of [ink, accent, panel, paper, body]) {
    if (!/^#[a-f0-9]{6}$/i.test(color)) throw new Error('Expected hex color');
  }
  const small = '(max-width: 509px), (min-width: 768px) and (max-width: 797px)';
  const mid = '(max-width: 1079px)';
  const stack = '(max-width: 619px), (min-width: 768px) and (max-width: 899px)';
  const src = name => 'profile/assets/' + name + '.svg';
  const image = (name, label, size = 100) => `<img src="${src(name)}" width="${size}%" alt="${escape(label)}">`;
  const source = (media, name, size = 100) => `<source media="${media}" width="${size}%" srcset="${src(name)}">`;
  function adaptive(name, label, draw) {
    for (const [suffix,w] of [['',840],['-mid',570],['-small',340]]) {
      write(name + suffix,draw(w,label));
    }
    return `<picture>${source(small,name+'-small')}${source(mid,name+'-mid')}${image(name,label)}</picture>`;
  }

  function letter(w,label) {
    const {add,text,finish} = page(w,label);
    const mobile = w === 340;
    const pad = mobile ? 21 : 32;
    const art = w === 840 ? 206 : mobile ? 105 : 130;
    const lineWidth = w - 2*pad - (mobile ? 0 : art + 14);
    const size = hand === 'caveat' ? (mobile ? 24 : w === 570 ? 25 : 29) : (mobile ? 20 : w === 570 ? 21 : 24);
    const leadSize = mobile || w===570 ? size + 5 : fit(hand,intro.lead,size + 9,lineWidth);
    let y = pad + leadSize * .67;
    const dot = '<pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#92bffb" opacity=".16"/></pattern>';
    add('<g transform="rotate(-1 12 30)">');
    for (const line of wrap(hand,intro.lead,leadSize,lineWidth)) {
      text(hand,line,leadSize,pad,y,ink);
      const i = line.indexOf(intro.highlight);
      if (i>=0) {
        const x = pad + (i ? width(hand,line.slice(0,i),leadSize) : 0);
        const len = width(hand,intro.highlight,leadSize);
        add(`<path transform="translate(${x} ${y+7}) scale(${len/120} 1)" d="M-3 1Q42 -6 122 -1Q76 -2 36 4" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>`);
      }
      y += Math.round(leadSize * 1.17);
    }
    y += 7;
    for (const line of intro.note.split(/(?<=\.) +/).flatMap(sentence => wrap(hand,sentence,size,lineWidth))) {
      text(hand,line,size,pad,y,body);
      y += Math.round(size * 1.23);
    }
    y += 10;
    text(hand,'— ' + intro.signoff,size+6,pad+4,y,accent);
    add('</g>');
    const height = Math.ceil(y + (mobile ? 53 : pad));
    const artY = mobile ? height - 90 : (height-art*5/6)/2;
    add(sketch(w-art-pad,artY,art,accent));
    return finish(height,paper,18,`<defs>${dot}</defs><rect width="${w}" height="${height}" rx="18" fill="url(#dots)"/>`);
  }

  function heading(s, n) {
    const label = [s.title,s.intro].filter(Boolean).join(' — ');
    const html = adaptive(s.kind,label,(w,label)=>{
      const {text,add,finish} = page(w,label);
      const compact = w === 340;
      const pad = compact ? 14 : 22;
      const x = compact ? 57 : 78;
      const baseline = compact ? 33 : 40;
      const size = fit('title',s.title,compact?20:27,w-x-pad-12);
      text('mono',String(n).padStart(2,'0'),compact?14:16,pad,baseline-2,accent);
      add(`<path d="M${x-(compact?20:25)} ${baseline+1}l7 -20" stroke="#49627d" stroke-width="1.6"/>`);
      text('title',s.title,size,x,baseline,ink);
      const left = Math.ceil(x + width('title',s.title,size) + 22);
      if (w-pad-left>40) add(`<path d="M${left} ${baseline-9}H${w-pad-6}" stroke="#2b425b"/><circle cx="${w-pad-4}" cy="${baseline-9}" r="3" fill="${accent}"/>`);
      const bodySize = compact ? 15 : 16;
      let h = baseline + (compact?18:22);
      if (s.intro) {
        for (const line of wrap('copy',s.intro,bodySize,w-2*pad)) {
          text('copy',line,bodySize,pad,h+6,body);
          h += bodySize+7;
        }
        h += 4;
      }
      return finish(h,panel,compact?12:15);
    });
    return `<h3>${html}</h3>`;
  }

  function engineering(s) {
    const label = [s.timeline.join(' → '),s.note,...s.stack.map(row=>row.items.join(', ')),s.rule].join(' · ');
    return adaptive('journey',label,(w,label)=>{
      const {add,text,finish}=page(w,label);
      const pad=w===340?18:26;
      const size=w===340?15:16;
      let y=36;
      if(w===840) {
        const chunks=s.timeline.map(t=>width('mono',t,15));
        const gap=(w-2*pad-chunks.reduce((a,b)=>a+b,0))/(chunks.length-1);
        if(gap<15)throw new Error('Shorten timeline labels');
        let x=pad;
        s.timeline.forEach((t,i)=>{
          text('mono',t,15,x,y,accent);
          x+=chunks[i];
          if(i<chunks.length-1)add(`<path d="M${x+10} ${y-5}h${gap-20}m-5-4 5 4-5 4" stroke="#5781aa" stroke-width="1.5" fill="none"/>`);
          x+=gap;
        });
        y+=38;
      } else {
        add(`<path d="M${pad+5} 29v${(s.timeline.length-1)*28}" stroke="#406589" stroke-width="1.5"/>`);
        for(const t of s.timeline) {
          add(`<circle cx="${pad+5}" cy="${y-7}" r="4.5" fill="${accent}" stroke="${paper}" stroke-width="2"/>`);
          text('mono',t,15,pad+23,y-2,accent);
          y+=28;
        }
        y+=8;
      }
      for(const line of wrap('copy',s.note,size,w-2*pad)) {
        text('copy',line,size,pad,y,body);
        y+=size+8;
      }
      y+=18;
      for(const row of s.stack){
        add(icon(row.icon,pad,y-16,20,accent));
        for(const line of wrap('copy',row.items.join('   ·   '),size,w-2*pad-34)){
          text('copy',line,size,pad+33,y,ink);
          y+=23;
        }
        y+=9;
      }
      y+=21;
      const top=y-16;
      for(const line of wrap('copy',s.rule,size,w-2*pad-20)) {
        text('copy',line,size,pad+16,y,body);
        y+=size+8;
      }
      add(`<path d="M${pad+1} ${top}V${y-20}" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>`);
      return finish(y+6,paper);
    });
  }

  function buttons(list, social) {
    const links = list.map(({url,label,icon:key},i)=>{
      if(new URL(url).protocol!=='https:')throw new Error('Expected HTTPS link');
      const name = (social ? 'social-' : 'tool-') + i;
      const w = social ? 228 : 400;
      const h = social ? 52 : 68;
      const size = fit('title',label,social?17:18,w-(social?66:92));
      const p = page(w,label);
      const x=social?(w-width('title',label,size)-33)/2:18;
      p.add(icon(key,x,h/2-11,22,accent));
      p.text('title',label,size,x+32,h/2+size*.34,ink);
      if (!social) p.add(icon('arrow',w-33,h/2-10,20,accent));
      write(name,p.finish(h,paper,12));
      if (social) {
        const smallButton = page(109,label);
        smallButton.add(icon(key,45,8,19,accent));
        smallButton.text('title',label,15,54.5,47,ink,'center');
        write(name+'-small',smallButton.finish(58,paper,10));
      }
      const tag=social?`<picture>${source(small,name+'-small',32)}${image(name,label,31)}</picture>`:`<picture>${source(stack,name,99)}${image(name,label,49)}</picture>`;
      return `<a href="${escape(url)}">${tag}</a>`;
    });
    return `<p align="center">\n${links.join('\n')}\n</p>`;
  }

  const parts=[adaptive('letter',[intro.lead,intro.note,'— '+intro.signoff].join(' '),letter)];
  for(const [index,section] of sections.entries()){
    const kind=section.kind;
    if(!['building','archives','engineering','ventures','tools'].includes(kind))throw new Error('Unknown section');
    parts.push(heading(section,index+1));
    if(kind==='engineering')parts.push(engineering(section));
    else if(kind==='tools')parts.push(buttons(section.links,false));
    else parts.push(galleries[kind]);
  }
  parts.push(adaptive('closing',footer.line,(w,label)=>{
    const p=page(w,label);
    const size=hand==='caveat'?(w===340?22:w===570?25:30):(w===340?18:w===570?20:23);
    let y=size+12;
    for (const line of w===340 ? label.split(/(?<=\.) +/).flatMap(s=>wrap(hand,s,size,w-30)) : wrap(hand,label,size,w-35)) {
      p.text(hand,line,size,w/2,y,ink,'center');
      y+=size+6;
    }
    return p.finish(y-size+18,panel);
  }));
  parts.push(buttons(footer.links,true));
  parts.push(`<p align="center"><code>${escape(footer.contact)}</code></p>`);
  return '<!-- Generated from profile.json and gallery/projects.json by npm run build -->\n\n'+parts.join('\n\n')+'\n';
}
