import UniformTypeIdentifiers
import AppKit
@preconcurrency import WebKit

final class Hellas: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandler {
    let benchmark = CommandLine.arguments.contains("--benchmark")
    let smoke = CommandLine.arguments.contains("--smoke") || CommandLine.arguments.contains("--benchmark")
    var main: NSWindow!
    var reader: NSWindow?
    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        NSApp.mainMenu = menu
        let app = NSMenu()
        menu.addItem(withTitle: "Эллада", action: nil, keyEquivalent: "").submenu = app
        app.addItem(withTitle: "Открыть книгу", action: #selector(book), keyEquivalent: "b").target = self
        app.addItem(withTitle: "Закрыть окно", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        app.addItem(withTitle: "Завершить игру", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let edit = NSMenu(title: "Правка")
        menu.addItem(withTitle: "Правка", action: nil, keyEquivalent: "").submenu = edit
        for (title, command, key) in [("Копировать","copy:","c"),("Вставить","paste:","v"),("Выделить всё","selectAll:","a")] {
            edit.addItem(withTitle: title, action: NSSelectorFromString(command), keyEquivalent: key)
        }
        main = window("game", "Эллада · Нити мифов", 1280, 720)
        if smoke {
            if benchmark {
                main.title = "Эллада · Проверка плавности"
                main.orderFrontRegardless()
            }
            DispatchQueue.main.asyncAfter(deadline:.now()+(benchmark ? 90 : 40)) { exit(2) }
        } else { NSApp.activate(ignoringOtherApps: true) }
    }
    func window(_ resource: String, _ title: String, _ width: Int, _ height: Int) -> NSWindow {
        let frame = NSRect(x: 0, y: 0, width: width, height: height)
        let win = NSWindow(contentRect: frame, styleMask: [.titled,.closable,.resizable,.miniaturizable], backing: .buffered, defer: false)
        win.isReleasedWhenClosed = false
        win.title = title
        win.minSize = NSSize(width: 720, height: 450)
        let config = WKWebViewConfiguration()
        if resource == "game" {
            config.userContentController.add(self, name: "quitHellas")
            config.userContentController.add(self, name: "saveEdition")
        }
        config.mediaTypesRequiringUserActionForPlayback = []
        if smoke { config.websiteDataStore = .nonPersistent() }
        if benchmark, #available(macOS 14.0, *) {
            config.preferences.inactiveSchedulingPolicy = .none
        }
        let view = WKWebView(frame: frame, configuration: config)
        view.navigationDelegate = self
        win.contentView = view
        win.center()
        win.makeFirstResponder(view)
        if !smoke { win.makeKeyAndOrderFront(nil) }
        let path = Bundle.main.url(forResource:resource,withExtension:"html")!
        view.loadFileURL(path, allowingReadAccessTo: path)
        return win
    }
    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame,
              message.webView?.url?.standardizedFileURL == Bundle.main.url(forResource: "game", withExtension: "html")?.standardizedFileURL else { return }
        if message.name == "saveEdition", let html = message.body as? String, html.hasPrefix("<!DOCTYPE html>") {
            let panel = NSSavePanel()
            panel.allowedContentTypes = [.html]
            panel.nameFieldStringValue = "Эллада — книга событий.html"
            panel.beginSheetModal(for: main) { response in
                guard response == .OK, let url = panel.url else { return }
                do { try html.write(to: url, atomically: true, encoding: .utf8) }
                catch { NSAlert(error: error).runModal() }
            }
            return
        }
        guard message.name == "quitHellas", message.body as? String == "exit" else { return }
        NSApp.terminate(nil)
    }
    @objc func book() {
        if reader == nil { reader = window("book","Книга Эллады",960,720) }
        if !smoke { reader?.makeKeyAndOrderFront(nil) }
    }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = action.request.url, url.isFileURL { decisionHandler(.allow); return }
        if action.navigationType == .linkActivated, let url = action.request.url, url.scheme == "https" { NSWorkspace.shared.open(url) }
        decisionHandler(.cancel)
    }
    func webView(_ view: WKWebView, didFinish navigation: WKNavigation!) {
        if !smoke { return }
        if benchmark { measure(view); return }
        if view.url?.lastPathComponent == "book.html" {
            view.evaluateJavaScript("document.querySelectorAll('details.divine').length===117 && document.querySelectorAll('details.storyEnd').length===20 && document.querySelectorAll('details.atlas').length") { result, err in
                print("Reader", result ?? "error"); exit((result as? Int) == 223 ? 0 : 3)
            }
        } else { check(view) }
    }
    // Use the real game loop in a separate, ephemeral data store. Avoid
    // including the one-time stage build in the steady-state measurements.
    func measure(_ view: WKWebView) {
        let js = """
        while (state !== "menu") await new Promise(resolve => setTimeout(resolve, 100));
        save.sound=false; save.fine=true; save.easy=true; renderer.setPixelRatio(1.5);
        const results=[];
        async function sample(label,begin) {
          const d=[], frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
          const first=Math.round((await frame())-begin);
          for(let i=0;i<20;i++)await frame();
          let prev=await frame();
          for(let i=0;i<160;i++){
             const stamp=await frame();
             d.push(stamp-prev);
             prev=stamp;
          }
          d.sort((a,b)=>a-b);
          const stat=optics.stats();
          if(stat.failed||!stat.width||renderer.getContext().getError())throw Error("WebGL: "+label);
          results.push({scene:label,firstMs:first,meanFps:Math.round(160000/d.reduce((a,b)=>a+b)),
            captionPaints:prologue.status?.captionPaints,filmFrames:prologue.status?.frames,
            over50:d.filter(ms=>ms>50).length,p95ms:Math.round(d[151]),maxMs:Math.round(d[159]),width:stat.width,triangles:stat.triangles});
        }
        for(const [i,j] of [[0,0],[10,9],[11,2]]){
           const [x,y]=journeys[i][j].start || [-3,4];
           save.stages[i]={step:j,x,y,hp:5};
           const begin=performance.now();
           enter(i,true);stopFilm();setState("field");
           await sample(g.kind,begin);
        }
        const c0=performance.now(); enter(2); nextLine(); nextLine();
        if(scene?.phase!=="swallow"||scene.num!==0)throw Error("Rhea");
        await sample("Rhea",c0);
        stopFilm();titleScreen();
        for(const [i,at] of [[0,11.5],[1,6],[2,6.3],[3,15.6],[4,23.4]]){
          const begin=performance.now();
          prologue.replay(i);prologue.aim(at);
          await sample("Act "+(i+1),begin);
          prologue.close(true);
        }
        titleScreen();
        const d0=performance.now();launchWalk();
        await sample("Delphi",d0);
        const a0=performance.now();
        wander.map(0);$("sailAeaea").click();
        await sample("Aeaea",a0);
        return JSON.stringify(results);
        """
        view.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { result in
            switch result {
            case .success(let value): print(value); exit(0)
            case .failure(let error): print(error); exit(1)
            }
        }
    }
    func check(_ view: WKWebView) {
        let js = """
        (()=>{try{
          if (state!=="menu")return "loading";
          if(!studio.roles.atlasTitan||!studio.roles.hippolyta||journeys[10].length!==12||genealogy.count()!==220||Object.keys(riddles.catalog).length!==20||!album.count().endsWith("143"))return "missing album or challenges";
          if(atlasEntries().length!==223||!wildGraphs.ForgeBull||!wildGraphs.Erythia)return "missing new chapter assets";
          save.fine=true; renderer.setPixelRatio(1.5);
          if(!window.webkit.messageHandlers.saveEdition)return "missing export";
          contents();library(4,pantheon.by.ares.index);
          if(document.querySelectorAll("[data-god-id]").length!==117||!document.querySelector(".godBust img")?.src.startsWith("data:image/webp"))return "missing pantheon";
          library(0,3);$("readAfter").click();
          if(state!=="after"||document.querySelectorAll("[data-end]").length!==20)return "missing chapter endings";
          document.querySelector("[data-part]").click();$("afterOther").click();$("afterSort").click();
          for(let i=0;i<3;i++)document.querySelector('[data-beat="'+i+'"]').click();
          $("afterDone").click();if(state!=="library"||save.afterStories[3]!==7)return "lost chapter ending";
          titleScreen();contents();$("openNights").click();
          if(state!=="night" || document.querySelectorAll("[data-night]").length!==12)return "missing nights";
          for(let n=0;n<12;n++)for(let j=0;j<3;j++){
            const b=nightBoard(n,j),sol=b.solve(b.start);
            if(!sol.length||!b.won(sol.reduce(b.change,b.start)))return "night puzzle "+n+"."+j;
          }
          $("nightExit").click();contents();$("openFates").click();
          if(state!=="fates" || document.querySelectorAll("[data-fate]").length!==20)return "missing fates";
          document.querySelector('[data-fate="daphne"]').click();
          if(!document.querySelector("[data-move]"))return "missing arrows";
          $("fateExit").click();titleScreen();
          localStorage.setItem("hellas-plates-1",JSON.stringify(["origins0"]));
          album.open();$("makeBook").click();
          if(state!=="folio"||!$("leafSave")||!$("leaf").innerText.includes(echoes.origins0.speech))return "missing book";
          $("leafClose").click();titleScreen();
          itinerary.open(1);if(document.querySelectorAll("[data-night-path]").length!==12)return "missing itinerary";
          $("nightClock").click();$("timeReport").click();
          if (state!=="pace" || !$("timeText").value.includes("Сюжет  00 мин 00 с") || document.querySelectorAll(".timeScroll tbody tr").length!==25) return "missing play time";
          $("timeBack").click();
          roads.open();roads.atlas();$("aVariants").click();
          if(state!=="variants" || document.querySelectorAll("[data-myth]").length!==12) return "missing myth variants";
          $("varBack").click();roads.close();
          options();journal.open();if(!$("slotsBack"))return "missing saves";titleScreen();
          roads.open(0);roads.begin(0);roads.play();roads.frame();
          const result=renderer.getContext().isContextLost()?"WebGL context lost":roads.status.mode;
          roads.open();roads.forks(0);roads.frame();roads.open();roads.voices(15);roads.frame();
          if(hearth.count<4||duets.length!==20||forks.length!==5)return "content error";
          const before = renderer.info.render.frame;
          roads.wander();
          const mini = document.querySelector("#walkMap canvas").getContext("2d");
          if (renderer.info.render.frame <= before || !renderer.info.render.triangles ||
              !mini.getImageData(160,160,1,1).data[3] || !$("walkTask").textContent) return "missing first frame";
          if(optics.stats().failed||!optics.stats().width||renderer.getContext().getError())return "rendering error";
          wander.key("KeyW");
          for(let n=0;n<8;n++){dt=0.05;t+=dt;roads.frame()}
          keys.delete("KeyW"); if(wander.status.h.z>=8)return "movement failed";
          if(wander.status.stops.length!==36 || Object.keys(enactments).length!==9)return "map error";
          const step=(key,n)=>{
            wander.key(key);
            for(let i=0;i<n;i++){dt=.05;t+=dt;roads.frame()}
            keys.delete(key);
          };
          step("KeyW",10);step("KeyD",37);
          if(wander.status.nearest?.id!==2)return "boat unreachable";
          wander.key("KeyE");wander.key("ArrowUp");wander.key("Escape");
          if(save.explore.found[2])return "trial skipped";
          wander.key("KeyE");
          for(const d of "10230101")wander.key(["ArrowUp","ArrowRight","ArrowDown","ArrowLeft"][+d]);
          if(wander.status.mode!=="dialog"||!save.explore.solved[2]||!save.explore.scenes[2])return "trial failed";
          wander.key("Escape");
          const tripod=wander.status.props.find(p=>p.k==="tripod");
          wander.map(0,true);
          document.querySelector('[data-goal="'+tripod.id+'"]').click();
          if(wander.status.goal!==tripod)return "missing workshop pin";
          if(Object.keys(midTurns).length!==20)return "missing campaign questions";
          roads.close();storySelection();$("knossosPlay").click();
          if(index!==12||standaloneScene!=="knossos")return "standalone maze";
          stopFilm();beatNo=1;loadStage();stopFilm();setState("field");action();
          if(!g.knot.tied||g.grilles.length!==3||!geo.labLattice)return "missing labyrinth";
          stopFilm();titleScreen();enter(2);nextLine();nextLine();
          if(scene?.phase!=="swallow"||scene.num!==0||!$("plateLayer").innerText.includes("Гестия"))return "missing Cronus";
          t+=1.1;playScene.frame();
          if(renderer.getContext().getError())return "Cronus rendering";
          stopFilm();titleScreen();save.sound=false;
          contents();$("arenaPlay").click();
          if(document.querySelectorAll("[data-god]").length!==14)return "arena roster";
          $("duelGo").click();
          if(!arena.match||!$("vsPause")||renderer.getContext().getError())return "arena rendering";
          $("vsPause").click();$("returnRoster").click();$("goBook").click();
          if(state!=="contents"||arena.match)return "arena exit";
          save.stages[3]={step:1,x:-11,y:0,hp:5};
          enter(3,true);stopFilm();setState("field");
          checkpoint();waymark.frame();
          if($("waymark")?.dataset.mode!=="saved"||!$("champion")||!$("invoke"))return "checkpoint";
          $("invoke").click();
          if(!divinity.on("zeus"))return "bolt";
          trackShot();renderWorld();drawUI();
          if(renderer.getContext().getError())return "boss rendering";
          titleScreen();
          for(const [i,n] of [[5,1],[15,1],[16,0],[7,1],[14,2],[17,1]]){
            const [x,y]=journeys[i][n].start||[0,0];
            save.stages[i]={x,y,hp:4,step:n};
            enter(i,true);stopFilm();setState("field");
            if (g.crossing) {
              updateGame();trackShot();renderWorld();drawUI();
              if(renderer.getContext().getError())return "encounter "+i;
            } else {
              const a=g.actors[0];p.x=a.x+1;p.y=a.y;
              action(a);
              if(state!=="hands"||!$("handBoard").querySelector("svg"))return "missing board "+i;
              hands.key({code:"Escape",preventDefault(){}});
              if(state!=="field")return "board exit";
            }
          }
          titleScreen();
          if(overtures.length!==5||reels.length!==25)return "missing films";
          for(const id of filmOrder){
            const film=reels[id];
            prologue.replay(id);
            prologue.aim(film.shots[2].start+1);
            if(!scene.act||prologue.status.prev!==2||renderer.getContext().getError())return "film "+film.act;
            if(id===6){
              prologue.pause(true);
              const mark=prologue.status.at;
              $("witnessOpen").click();
              for(const b of document.querySelectorAll("[data-voice-index]"))b.click();
              const answer=[...document.querySelectorAll("[data-inference]")].find(b=>b.textContent===witnesses.stories[id][3]);
              if(!answer)return "missing Rhea";
              answer.click();
              $("wReturn").click();
              if(!witnesses.solved.has(id)||prologue.status.at!==mark||!prologue.status.paused)return "lost position";
            }
            prologue.close(true);
          }
          if(state!=="screenings")return "broken cinema";
          return result;
        }catch(e){return String(e)}})()
        """
        view.evaluateJavaScript(js) { result, err in
            let state = result as? String
            if state == "loading" { DispatchQueue.main.asyncAfter(deadline:.now()+0.3){ self.check(view) }; return }
            print("Game",result ?? "error",err?.localizedDescription ?? "")
            if state != "play" { exit(1) }
            self.book()
        }
    }
    func applicationShouldHandleReopen(_ sender:NSApplication, hasVisibleWindows flag:Bool) -> Bool {
        main.makeKeyAndOrderFront(nil); return true
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
}
let app = NSApplication.shared
let delegate = Hellas()
app.delegate = delegate
app.setActivationPolicy(delegate.smoke ? .accessory : .regular)
app.run()
