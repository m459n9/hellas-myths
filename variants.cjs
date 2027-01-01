const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

(async () => {
  const browser = await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
  try {
    const page = await browser.newPage({offline:true,viewport:{width:1440,height:810}});
    const errors = [];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()); });
    page.setDefaultTimeout(30000);
    const open = async () => {
      await page.goto(pathToFileURL(process.argv[2] || "Эллада.html").href);
      await page.waitForFunction('state==="menu"');
      for (const id of ["readBook","allMyths","aVariants"]) await page.click("#"+id);
      await page.waitForFunction('state==="variants" && document.fonts.status==="loaded"');
    };
    const shot = async name => {
      if (process.env.SHOTS) await page.screenshot({path:"/tmp/variants"+name+".jpg",quality:90});
    };
    await open();
    await shot("Start");
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.getAttribute("[data-myth][aria-current=true]","data-myth"),"1");
    await page.keyboard.press("1");
    if (await page.locator(".varMiss").count()) await page.keyboard.press("2");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(()=>state),"roads");
    assert(await page.isVisible("#aVariants"));
    await open();
    assert.equal(await page.getAttribute("[data-myth][aria-current=true]","data-myth"),"1");
    assert.equal(await page.locator(".varLine").count(),4);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.locator(".varQuote:enabled").count(),2);
    const issues = await page.evaluate(()=>{
      const list = s=>[...document.querySelectorAll("#varStage "+s)];
      const click = s=>document.querySelector(s).click();
      const check = (v,why)=>{ if(!v) throw Error(why); };
      const saveBefore = JSON.stringify(save);
      const bad = [];
      const fit = (i,label) => {
        for (const el of list("*")) {
          const r = el.getBoundingClientRect();
          if(r.right>1440.1 || r.bottom>810.1 || r.left<0 || r.top<0 || (el.clientHeight && (el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)))
            bad.push([i,label,el.className,el.tagName,el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth]);
        }
        for(const side of list(".varQuote")){
          const b=side.lastElementChild.getBoundingClientRect();
          if (b.bottom > side.getBoundingClientRect().bottom-5) bad.push([i,label,"card overflow",b.bottom]);
        }
      };
      check(variants.myths.length===12,"myths");
      check(new Set(variants.myths.map(m=>m.id)).size===12,"duplicate");
      for(const [i,m] of variants.myths.entries()){
        click('[data-myth="'+i+'"]');
        const initial = [];
        for(let pass=0;pass<2;pass++){
          if(pass) click("#varReplay");
          for(let q=0;q<2;q++){
            if(i===1 && !pass && !q) continue;
            fit(i,"choose"+q);
            const prompt = list(".varLead")[0].lastChild.textContent.trim();
            const a = [m.a,m.b].findIndex(source=>source[q+3]===prompt);
            check(a>=0,"unmatched");
            if(!pass) initial[q] = a;
            else check(initial[q]!==a,"same replay");
            list(".varQuote")[1-a].click();
            check(list(".varMiss").length===1 && !document.getElementById("varNext"),"wrong");
            check(variants.done(i)===!!pass,"score");
            fit(i,"miss"+q);
            list(".varQuote")[a].click();
            check(list(".varNote")[0].textContent.includes(m.notes[q]),"feedback");
            for(const [idx,src] of [m.a,m.b].entries())
              for(const piece of src.slice(0,q+4))
                check(list(".varQuote")[idx].textContent.includes(piece),"missing source");
            fit(i,"review"+q);
            if(!q) click("#varNext");
          }
          check(variants.done(i) && variants.count()===i+1,"completion");
        }
      }
      check(JSON.stringify(save)===saveBefore,"campaign changed");
      return bad;
    });
    await shot("Last");
    await page.click("#varNext");
    assert.equal(await page.getAttribute("[aria-current=true][data-myth]","data-myth"),"0");
    await page.click("#varBack");
    assert.match(await page.innerText("#aVariants"),/12\s*\/\s*12/);
    await open();
    assert.equal(await page.evaluate(()=>variants.count()),12);
    await page.click("#varBack");
    await page.evaluate(()=>{ $("roads").hidden=true; variants.open(titleScreen,6); });
    assert.equal(await page.getAttribute("[aria-current=true][data-myth]","data-myth"),"6");
    await page.keyboard.press("Escape");
    assert.equal(await page.evaluate(()=>state),"menu");
    assert.deepEqual(errors,[]);
    assert.deepEqual(issues,[]);
    console.log("12 myths, 24 pairs of details, repeat, errors, offline progress, layout and exits OK");
  } finally {await browser.close();}
})().catch(e=>{ console.error(e); process.exitCode=1; });
